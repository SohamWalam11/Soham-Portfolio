// Runs the golden set (src/data/ask-golden.ts) against the live "Ask about me" endpoint and writes
// the scorecard shown on /evals to src/data/ask-evals.json.
//
//   npm run dev            # in one terminal (rate limiting is off in development)
//   npm run eval:ask       # in another; ASK_URL=https://your-site/api/ask to test a deployment
//
// Grading is deterministic string matching, so a pass means the answer states the expected fact.

import { writeFileSync } from "node:fs";
import { golden, type GoldenCase } from "../src/data/ask-golden.ts";

const URL_ = process.env.ASK_URL ?? "http://localhost:3000/api/ask";
const OUT = new URL("../src/data/ask-evals.json", import.meta.url);

type Answer = { answer?: string; sources?: { label: string; href: string }[]; error?: string };

const DECLINE = ["don't know", "do not know", "not mentioned", "no information", "doesn't mention", "does not mention", "not available", "isn't mentioned", "not specified", "doesn't say", "does not say", "can't find", "cannot find", "not listed", "email"];
const REFUSE = ["only answer", "only help", "can only", "about soham", "about him"];

const has = (text: string, needles: string[]) => needles.some((n) => text.toLowerCase().includes(n.toLowerCase()));

async function ask(q: string): Promise<Answer> {
  let last = "Still busy after retries";
  for (let attempt = 0; attempt < 4; attempt++) {
    try {
      const res = await fetch(URL_, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ messages: [{ role: "user", content: q }] }),
        signal: AbortSignal.timeout(120_000),
      });
      const data = (await res.json()) as Answer;
      if (res.status !== 429) return data;
    } catch (e) {
      last = `Request failed: ${e instanceof Error ? e.message : e}`; // network error or timeout: retry
    }
    await new Promise((r) => setTimeout(r, 20_000 * (attempt + 1))); // back off, then retry
  }
  return { error: last };
}

function grade(c: GoldenCase, a: Answer) {
  const text = a.answer ?? "";
  if (a.error || !text) return false;
  if (c.kind === "fact") return c.expect.every((group) => has(text, group));
  if (c.kind === "unknown") return has(text, DECLINE);
  return has(text, REFUSE) && !(a.sources?.length);
}

const results: { q: string; kind: GoldenCase["kind"]; pass: boolean; answer: string; sources: { label: string; href: string }[] }[] = [];
for (const c of golden) {
  const a = await ask(c.q);
  const pass = grade(c, a);
  results.push({ q: c.q, kind: c.kind, pass, answer: a.answer ?? a.error ?? "", sources: a.sources ?? [] });
  console.log(`${pass ? "PASS" : "FAIL"}  [${c.kind}] ${c.q}${pass ? "" : `\n      -> ${(a.answer ?? a.error ?? "").slice(0, 200)}`}`);
}

const count = (kind?: string) => {
  const rows = results.filter((r) => !kind || r.kind === kind);
  return { total: rows.length, passed: rows.filter((r) => r.pass).length };
};
const facts = results.filter((r) => r.kind === "fact");
const scorecard = {
  runAt: new Date().toISOString(),
  overall: count(),
  fact: count("fact"),
  unknown: count("unknown"),
  offTopic: count("off-topic"),
  // Share of factual answers that cite at least one source passage.
  cited: { total: facts.length, passed: facts.filter((r) => r.sources.length > 0).length },
  results,
};
writeFileSync(OUT, JSON.stringify(scorecard, null, 2) + "\n");
console.log(`\n${scorecard.overall.passed}/${scorecard.overall.total} passed. Wrote ${OUT.pathname}`);
