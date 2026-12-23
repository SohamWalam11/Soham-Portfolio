// Builds the "Ask about me" RAG index: chunks the site's data, adds the ROSFix README,
// embeds every chunk with Gemini and writes src/data/rag-index.json.
//
//   npm run rag:index          (reads GEMINI_API_KEY from .env.local)
//
// Without a key it leaves the existing index alone and exits 0, so builds never fail on it.
import { writeFileSync } from "node:fs";
import { GoogleGenAI } from "@google/genai";
import { buildCorpus, corpusHash, type Chunk } from "../src/lib/rag/corpus.ts";

const MODEL = "gemini-embedding-001";
const DIM = 768;
const OUT = new URL("../src/data/rag-index.json", import.meta.url);

/** Splits a README into one chunk per "## " section, dropping badges, code fences and very short sections. */
async function readmeChunks(repo: string, project: string, href: string): Promise<Chunk[]> {
  const res = await fetch(`https://raw.githubusercontent.com/${repo}/HEAD/README.md`);
  if (!res.ok) {
    console.warn(`README for ${repo}: HTTP ${res.status}, skipped`);
    return [];
  }
  const md = await res.text();
  return md
    .split(/\n(?=## )/)
    .map((section) => {
      const heading = section.match(/^#+\s*(.+)/)?.[1]?.trim() ?? project;
      const text = section
        .replace(/```[\s\S]*?```/g, " ")
        .replace(/!\[[^\]]*\]\([^)]*\)/g, " ")
        .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
        .replace(/[#*`|>]/g, " ")
        .replace(/\s+/g, " ")
        .trim()
        .slice(0, 1800);
      return { heading, text };
    })
    .filter((s) => s.text.length > 120)
    .map((s, i) => ({
      id: `readme-${project.toLowerCase()}-${i}`,
      title: `${project} README: ${s.heading}`,
      text: `${project} (${repo}) README, ${s.heading}: ${s.text}`,
      href,
      source: "Project README",
    }));
}

async function main() {
  const key = process.env.GEMINI_API_KEY;
  if (!key) {
    console.log("rag:index: GEMINI_API_KEY not set; keeping the existing index.");
    return;
  }

  const chunks = [...buildCorpus(), ...(await readmeChunks("SohamWalam11/ros2-safety-lint", "ROSFix", "/projects/rosfix"))];
  const ai = new GoogleGenAI({ apiKey: key });

  const vectors: number[][] = [];
  const BATCH = 50;
  for (let i = 0; i < chunks.length; i += BATCH) {
    // The free tier allows 100 embeddings a minute (each text counts), so pace two batches a minute.
    if (i > 0 && i % (BATCH * 2) === 0) await new Promise((r) => setTimeout(r, 61_000));
    const batch = chunks.slice(i, i + BATCH);
    const res = await ai.models.embedContent({
      model: MODEL,
      contents: batch.map((c) => `${c.title}\n${c.text}`),
      config: { taskType: "RETRIEVAL_DOCUMENT", outputDimensionality: DIM },
    });
    const embs = res.embeddings ?? [];
    if (embs.length !== batch.length) throw new Error(`Expected ${batch.length} embeddings, got ${embs.length}`);
    for (const e of embs) vectors.push(normalize(e.values ?? []));
  }

  const index = {
    model: MODEL,
    dim: DIM,
    builtAt: new Date().toISOString(),
    // Lets the server notice when profile data changed after the index was built.
    corpusHash: corpusHash(buildCorpus()),
    chunks: chunks.map((c, i) => ({ ...c, vector: vectors[i].map((v) => Math.round(v * 1e4) / 1e4) })),
  };
  writeFileSync(OUT, JSON.stringify(index));
  console.log(`rag:index: ${chunks.length} chunks embedded with ${MODEL} (${DIM} dims) -> src/data/rag-index.json`);
}

function normalize(v: number[]) {
  const n = Math.hypot(...v) || 1;
  return v.map((x) => x / n);
}


main().catch((e) => {
  console.error("rag:index failed:", e instanceof Error ? e.message : e);
  process.exit(1);
});
