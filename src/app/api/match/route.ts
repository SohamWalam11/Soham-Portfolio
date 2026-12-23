import { profile } from "@/data/profile";
import { generate, geminiClient, geminiEnabled, geminiErrorResponse, parseJson, rateLimiter } from "@/lib/gemini";
import { retrieve, type Retrieved } from "@/lib/rag/retrieve";
import { sourceLinks } from "@/lib/rag/sources";

// "Check the fit": a recruiter pastes a job description; each requirement is matched to evidence
// from the site's own RAG index, with links, and gaps are stated plainly. Needs GEMINI_API_KEY.
//
// 1. Extract up to MAX_REQUIREMENTS concrete requirements from the job description.
// 2. Retrieve passages for each requirement (hybrid search over the site's data).
// 3. Judge every requirement against the numbered passages only: strong, partial or gap.

const MIN_CHARS = 80;
const MAX_CHARS = 6000;
const MAX_REQUIREMENTS = 8;
const rateLimited = rateLimiter(5, 60 * 60 * 1000); // 5 checks per IP per hour: each one makes ~10 API calls

export type Verdict = "strong" | "partial" | "gap";
export type MatchItem = { requirement: string; verdict: Verdict; evidence: string; sources: { label: string; href: string }[] };
export type MatchResult = { role: string; summary: string; items: MatchItem[] };

const EXTRACT_SCHEMA = {
  type: "object",
  properties: {
    role: { type: "string" },
    requirements: { type: "array", items: { type: "string" } },
  },
  required: ["role", "requirements"],
  additionalProperties: false,
} as const;

const JUDGE_SCHEMA = {
  type: "object",
  properties: {
    summary: { type: "string" },
    items: {
      type: "array",
      items: {
        type: "object",
        properties: {
          requirement: { type: "string" },
          verdict: { type: "string", enum: ["strong", "partial", "gap"] },
          evidence: { type: "string" },
          citations: { type: "array", items: { type: "integer" } },
        },
        required: ["requirement", "verdict", "evidence", "citations"],
        additionalProperties: false,
      },
    },
  },
  required: ["summary", "items"],
  additionalProperties: false,
} as const;

const EXTRACT_SYSTEM = `You read a job description and list what the candidate must have.

Return the job title as "role" (or "Unspecified role"). In "requirements", list at most ${MAX_REQUIREMENTS} concrete requirements, most important first: skills, technologies, kinds of experience, domain knowledge. Each one short (under 12 words) and self-contained. Merge near-duplicates. Skip benefits, company descriptions, location, salary and generic traits like "team player". If the text is not a job description, return an empty list.`;

const JUDGE_SYSTEM = `You assess how well Soham Walam fits a job's requirements, for a recruiter. You are given the requirements and numbered passages from Soham's resume, LinkedIn profile, project pages and project READMEs.

Judge each requirement using only the passages:
- "strong": the passages show direct, concrete evidence (he built, shipped or measured this).
- "partial": related or adjacent evidence only (a similar tool, coursework, a smaller scope).
- "gap": the passages don't show it. Say so plainly; never stretch evidence or guess.

"evidence" is one sentence in the third person naming the specific project, role or number, or for a gap, what is missing. "citations" lists the passage numbers used (empty for a gap). Keep the requirements in the order given.

"summary" is two sentences for the recruiter: overall fit and the most notable gap, honestly. No markdown.`;

function contextBlock(passages: Retrieved[]) {
  return passages.map((p, i) => `[${i + 1}] ${p.title} (source: ${p.source})\n${p.text}`).join("\n\n");
}

export async function GET() {
  return Response.json({ enabled: geminiEnabled() });
}

export async function POST(req: Request) {
  if (!geminiEnabled()) return Response.json({ error: "Not configured" }, { status: 503 });
  if (rateLimited(req)) return Response.json({ error: "Too many checks. Try again later." }, { status: 429 });

  let jd = "";
  try {
    const body = (await req.json()) as { jd?: unknown };
    jd = typeof body.jd === "string" ? body.jd.trim().slice(0, MAX_CHARS) : "";
  } catch {
    jd = "";
  }
  if (jd.length < MIN_CHARS) return Response.json({ error: `Paste a job description (at least ${MIN_CHARS} characters).` }, { status: 400 });

  const client = geminiClient();
  try {
    const extracted = parseJson<{ role?: string; requirements?: string[] }>(
      await generate(client, {
        contents: [{ role: "user", parts: [{ text: jd }] }],
        config: { systemInstruction: EXTRACT_SYSTEM, maxOutputTokens: 1000, responseMimeType: "application/json", responseJsonSchema: EXTRACT_SCHEMA },
      }),
    );
    const requirements = (extracted?.requirements ?? []).map((r) => r.trim()).filter(Boolean).slice(0, MAX_REQUIREMENTS);
    if (requirements.length === 0) {
      return Response.json({ error: "That doesn't look like a job description. Paste the requirements section." }, { status: 422 });
    }

    // One retrieval per requirement, merged into a single numbered list (deduplicated by chunk).
    const perRequirement = await Promise.all(requirements.map((r) => retrieve(client, r, 4)));
    const passages = [...new Map(perRequirement.flat().map((p) => [p.id, p])).values()];

    const judged = parseJson<{ summary?: string; items?: { requirement: string; verdict: Verdict; evidence: string; citations: number[] }[] }>(
      await generate(client, {
        contents: [{ role: "user", parts: [{ text: `Requirements:\n${requirements.map((r, i) => `${i + 1}. ${r}`).join("\n")}` }] }],
        config: {
          systemInstruction: `${JUDGE_SYSTEM}\n\n<passages>\n${contextBlock(passages)}\n</passages>`,
          maxOutputTokens: 4000,
          responseMimeType: "application/json",
          responseJsonSchema: JUDGE_SCHEMA,
        },
      }),
    );
    if (!judged?.items?.length) return Response.json({ error: "Sorry, I couldn't assess that. Try again." }, { status: 502 });

    const items: MatchItem[] = judged.items.map((it) => {
      const cited = it.verdict === "gap" ? [] : it.citations.map((n) => passages[n - 1]).filter((p): p is Retrieved => Boolean(p));
      return { requirement: it.requirement, verdict: it.verdict, evidence: it.evidence, sources: sourceLinks(cited, 2) };
    });
    const result: MatchResult = { role: extracted?.role || "Unspecified role", summary: judged.summary ?? "", items };
    return Response.json({ ...result, contact: profile.email });
  } catch (error) {
    return geminiErrorResponse(error);
  }
}
