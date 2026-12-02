import type { GoogleGenAI } from "@google/genai";
import { buildCorpus, type Chunk } from "./corpus.ts";
import rawIndex from "../../data/rag-index.json";

type IndexedChunk = Chunk & { vector: number[] };
type RagIndex = { model: string; dim: number; builtAt: string; corpusHash: string; chunks: IndexedChunk[] };
const index = rawIndex as unknown as RagIndex;

export type Retrieved = Chunk & { score: number; vectorScore: number | null; keywordScore: number };

// The live corpus always wins, so edits to profile data show up immediately. Stored vectors are
// reused only for chunks whose text is unchanged; new or edited chunks fall back to keyword search
// until `npm run rag:index` is run again. README chunks exist only in the index.
const live = buildCorpus();
const stored = new Map(index.chunks.map((c) => [c.id, c]));
const liveIds = new Set(live.map((c) => c.id));
const corpus: (Chunk & { vector: number[] | null })[] = [
  ...live.map((c) => {
    const s = stored.get(c.id);
    return { ...c, vector: s && s.text === c.text ? s.vector : null };
  }),
  ...index.chunks.filter((c) => !liveIds.has(c.id)),
];

/* ---------------------------- keyword search (BM25) ---------------------------- */

const STOP = new Set("a an and are as at be by did does do for from has have he his how i in is it its me my of on or that the to was what when where which who why with you your about soham".split(" "));
const tokenize = (s: string) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9+#.\s-]/g, " ")
    .split(/\s+/)
    .map((t) => t.replace(/^[.-]+|[.-]+$/g, ""))
    .filter((t) => t.length > 1 && !STOP.has(t));

const docs = corpus.map((c) => tokenize(`${c.title} ${c.text}`));
const avgLen = docs.reduce((a, d) => a + d.length, 0) / Math.max(1, docs.length);
const df = new Map<string, number>();
for (const d of docs) for (const t of new Set(d)) df.set(t, (df.get(t) ?? 0) + 1);

function bm25(query: string[], i: number, k1 = 1.4, b = 0.75) {
  const d = docs[i];
  let score = 0;
  for (const q of new Set(query)) {
    const tf = d.filter((t) => t === q).length;
    if (!tf) continue;
    const n = df.get(q) ?? 0;
    const idf = Math.log(1 + (corpus.length - n + 0.5) / (n + 0.5));
    score += idf * ((tf * (k1 + 1)) / (tf + k1 * (1 - b + (b * d.length) / avgLen)));
  }
  return score;
}

/* ------------------------------- vector search -------------------------------- */

async function embedQuery(ai: GoogleGenAI, text: string): Promise<number[] | null> {
  try {
    const res = await ai.models.embedContent({
      model: index.model,
      contents: [text],
      config: { taskType: "RETRIEVAL_QUERY", outputDimensionality: index.dim },
    });
    const v = res.embeddings?.[0]?.values;
    if (!v?.length) return null;
    const n = Math.hypot(...v) || 1;
    return v.map((x) => x / n);
  } catch (e) {
    console.error("RAG query embedding failed, using keyword search only:", e instanceof Error ? e.message : e);
    return null;
  }
}

const dot = (a: number[], b: number[]) => a.reduce((s, x, i) => s + x * b[i], 0);

/**
 * Hybrid retrieval: cosine similarity on Gemini embeddings (70%) plus normalised BM25 (30%).
 * Returns the top `k` chunks with their scores, for grounding and for showing sources.
 */
export async function retrieve(ai: GoogleGenAI, question: string, k = 6): Promise<Retrieved[]> {
  const q = tokenize(question);
  const keyword = corpus.map((_, i) => bm25(q, i));
  const maxKeyword = Math.max(...keyword, 1e-9);
  const qv = corpus.some((c) => c.vector) ? await embedQuery(ai, question) : null;

  return corpus
    .map((c, i) => {
      const vectorScore = qv && c.vector ? dot(qv, c.vector) : null;
      const keywordScore = keyword[i] / maxKeyword;
      const score = vectorScore === null ? keywordScore * (qv ? 0.5 : 1) : 0.7 * vectorScore + 0.3 * keywordScore;
      return { id: c.id, title: c.title, text: c.text, href: c.href, source: c.source, score, vectorScore, keywordScore };
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, k);
}

export const indexInfo = { model: index.model, builtAt: index.builtAt, chunks: corpus.length, embedded: corpus.filter((c) => c.vector).length };
