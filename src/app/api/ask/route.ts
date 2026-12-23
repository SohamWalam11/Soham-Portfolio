import { profile } from "@/data/profile";
import { generate, geminiClient, geminiEnabled, geminiErrorResponse, parseJson, rateLimiter } from "@/lib/gemini";
import { retrieve, type Retrieved } from "@/lib/rag/retrieve";
import { sourceLinks } from "@/lib/rag/sources";

// "Ask about me": answers questions about Soham, grounded only in the site's own data.
// Needs GEMINI_API_KEY in the server environment; without it the endpoint returns 503
// and the widget hides itself.

const MAX_TURNS = 10;
const MAX_CHARS = 500;
const rateLimited = rateLimiter(15, 60 * 60 * 1000); // 15 questions per IP per hour

const SYSTEM = `You answer questions from visitors to Soham Walam's portfolio website.

You are given numbered passages retrieved from Soham's resume, LinkedIn profile, project pages and project READMEs. Answer only from those passages. If they don't contain the answer, say you don't know and suggest emailing ${profile.email}. Never invent employers, dates, numbers or skills. Refer to Soham in the third person.

Keep answers short: two to four sentences, plain text, no headings or markdown. If a question is not about Soham or his work, politely say you can only answer questions about him.

In "citations", list the numbers of the passages your answer relies on, most relevant first, at most three. Use an empty list when you don't use any passage.`;

const ANSWER_SCHEMA = {
  type: "object",
  properties: {
    answer: { type: "string" },
    citations: { type: "array", items: { type: "integer" } },
  },
  required: ["answer", "citations"],
  additionalProperties: false,
} as const;

/** Numbered passages for the prompt. */
function contextBlock(passages: Retrieved[]) {
  return passages.map((p, i) => `[${i + 1}] ${p.title} (source: ${p.source})\n${p.text}`).join("\n\n");
}

type Turn = { role: "user" | "assistant"; content: string };

function parseTurns(body: unknown): Turn[] | null {
  if (!body || typeof body !== "object" || !Array.isArray((body as { messages?: unknown }).messages)) return null;
  const raw = (body as { messages: unknown[] }).messages.slice(-MAX_TURNS);
  const turns: Turn[] = [];
  for (const m of raw) {
    if (!m || typeof m !== "object") return null;
    const { role, content } = m as { role?: unknown; content?: unknown };
    if ((role !== "user" && role !== "assistant") || typeof content !== "string") return null;
    const text = content.trim().slice(0, MAX_CHARS);
    if (!text) return null;
    turns.push({ role, content: text });
  }
  // The conversation must start and end with a user turn.
  while (turns.length && turns[0].role !== "user") turns.shift();
  if (!turns.length || turns[turns.length - 1].role !== "user") return null;
  return turns;
}

export async function GET() {
  return Response.json({ enabled: geminiEnabled() });
}

export async function POST(req: Request) {
  if (!geminiEnabled()) return Response.json({ error: "Not configured" }, { status: 503 });

  if (rateLimited(req)) return Response.json({ error: "Too many questions. Try again later." }, { status: 429 });

  let turns: Turn[] | null = null;
  try {
    turns = parseTurns(await req.json());
  } catch {
    turns = null;
  }
  if (!turns) return Response.json({ error: "Invalid request" }, { status: 400 });

  const client = geminiClient();
  // Retrieve with the latest question plus the one before it, so follow-ups ("what stack did it use?") keep their subject.
  const userTurns = turns.filter((t) => t.role === "user").map((t) => t.content);
  const passages = await retrieve(client, userTurns.slice(-2).join("\n"));
  const request = {
    contents: turns.map((t) => ({ role: t.role === "assistant" ? "model" : "user", parts: [{ text: t.content }] })),
    config: {
      systemInstruction: `${SYSTEM}\n\n<passages>\n${contextBlock(passages)}\n</passages>`,
      maxOutputTokens: 2000,
      responseMimeType: "application/json",
      responseJsonSchema: ANSWER_SCHEMA,
    },
  };
  try {
    const response = await generate(client, request);

    if (response.promptFeedback?.blockReason || response.candidates?.[0]?.finishReason === "SAFETY") {
      return Response.json({ answer: "I can only answer questions about Soham and his work.", sources: [] });
    }
    // Unparseable (e.g. cut off at max tokens): show what we have, without sources.
    const parsed = parseJson<{ answer?: string; citations?: number[] }>(response) ?? { answer: (response.text ?? "").trim() };
    // Cited passages become source links (one per page); the full retrieved set is returned for transparency.
    const cited = (parsed.citations ?? []).map((n) => passages[n - 1]).filter((p): p is Retrieved => Boolean(p));
    const sources = sourceLinks(cited);
    const context = passages.map((p, i) => ({ n: i + 1, title: p.title, source: p.source, score: Math.round(p.score * 100) / 100, cited: cited.includes(p) }));
    return Response.json({ answer: parsed.answer?.trim() || "Sorry, I couldn't answer that.", sources, context });
  } catch (error) {
    return geminiErrorResponse(error);
  }
}
