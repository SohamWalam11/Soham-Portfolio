// Turns everything the site knows about Soham into retrieval chunks.
// Uses relative .ts imports so `node scripts/build-rag-index.ts` can run it without a bundler.
import { createHash } from "node:crypto";
import { awards, certifications, educationList, experience, openSource, profile, projects, techStack } from "../../data/profile.ts";
import { knowledge } from "../../data/knowledge.ts";

export type Chunk = {
  id: string;
  title: string;
  text: string;
  /** Where the visitor can read more. */
  href: string;
  /** Where the fact comes from, shown with citations. */
  source: string;
};

export function buildCorpus(): Chunk[] {
  const chunks: Chunk[] = [];
  const add = (c: Chunk) => chunks.push({ ...c, text: c.text.replace(/\s+/g, " ").trim() });

  add({
    id: "profile",
    title: "Profile",
    source: "Site",
    href: "/#about",
    text: `${profile.name}. ${profile.roles.join(", ")}. Based in ${profile.location}. Currently ${profile.currentRole.title} at ${profile.currentRole.company}. ${profile.education}. Status: ${profile.status}. ${profile.about.join(" ")}`,
  });
  add({ id: "now", title: `Now (updated ${profile.now.updated})`, source: "Site", href: "/#now", text: profile.now.items.join(" ") });

  for (const g of techStack) add({ id: `stack-${slug(g.group)}`, title: `Skills: ${g.group}`, source: "Site", href: "/#stack", text: `${g.group}: ${g.items.join(", ")}.` });

  for (const e of experience) {
    for (const p of e.positions) {
      const base = `${p.title} at ${e.company} (${p.type}, ${p.period}, ${e.location}).`;
      // One chunk per bullet keeps retrieval precise; the header line gives each chunk its context.
      if (p.bullets.length === 0) add({ id: `exp-${slug(e.company)}`, title: `${e.company}: ${p.title}`, source: "Resume", href: "/experience#experience", text: `${base} Skills: ${p.skills.join(", ")}.` });
      p.bullets.forEach((b, i) =>
        add({ id: `exp-${slug(e.company)}-${i}`, title: `${e.company}: ${p.title}`, source: "Resume", href: "/experience#experience", text: `${base} ${b}` }),
      );
    }
    if (e.flow) {
      add({
        id: `exp-${slug(e.company)}-flow`,
        title: `${e.company}: ${e.flow.title}`,
        source: "Resume",
        href: "/experience#experience",
        text: `${e.flow.title} built at ${e.company}: ${e.flow.steps.map((s) => `${s.label} (${[s.detail, ...(s.parts ?? [])].filter(Boolean).join(", ")})`).join("; ")}.`,
      });
    }
  }

  for (const p of projects) {
    const href = `/projects/${p.slug}`;
    add({ id: `proj-${p.slug}`, title: p.title, source: "Resume", href, text: `${p.title} (${p.kind}, ${p.year}): ${p.tagline} Stack: ${p.stack.join(", ")}. ${p.description.join(" ")}` });
    if (p.highlights) add({ id: `proj-${p.slug}-numbers`, title: `${p.title}: key numbers`, source: "Resume", href, text: `${p.title} key numbers: ${p.highlights.map((h) => `${h.value} ${h.label}`).join("; ")}.` });
    if (p.flow) add({ id: `proj-${p.slug}-flow`, title: `${p.title}: ${p.flow.title}`, source: "Resume", href, text: `${p.title}, ${p.flow.title}: ${p.flow.steps.map((s) => `${s.label} (${[s.detail, ...(s.parts ?? [])].filter(Boolean).join(", ")})`).join("; ")}.` });
    p.evals?.forEach((e) =>
      add({
        id: `proj-${p.slug}-eval-${slug(e.title)}`,
        title: `${p.title}: eval, ${e.title}`,
        source: "Resume",
        href: `${href}#evals`,
        text: `${p.title} evaluation, ${e.title}. ${e.setup} Results: ${e.metrics.map((m) => `${m.label} ${m.before ? `${m.before} to ` : ""}${m.after}`).join("; ")}.${e.failures?.length ? ` What didn't work: ${e.failures.join(" ")}` : ""}`,
      }),
    );
    if (p.incidents?.length) {
      add({
        id: `proj-${p.slug}-incidents`,
        title: `${p.title}: what broke and how it was fixed`,
        source: "Resume",
        href: `${href}#what-broke`,
        text: `${p.title} production problems and fixes: ${p.incidents.map((i) => `${i.title}: ${i.problem} Fix: ${i.fix}`).join(" ")}`,
      });
    }
    p.sections?.forEach((s) => add({ id: `proj-${p.slug}-${slug(s.heading)}`, title: `${p.title}: ${s.heading}`, source: "Resume", href, text: `${p.title}, ${s.heading}: ${s.body.join(" ")}` }));
    if (p.install) add({ id: `proj-${p.slug}-install`, title: `${p.title}: install`, source: "Project README", href, text: `Install ${p.title}: ${p.install.map((i) => `${i.label}: ${i.command}`).join("; ")}.` });
    if (p.links?.length) add({ id: `proj-${p.slug}-links`, title: `${p.title}: links`, source: "Site", href, text: `${p.title} links: ${p.links.map((l) => `${l.label} ${l.href}`).join("; ")}.` });
  }

  for (const o of openSource) add({ id: `oss-${slug(o.title)}`, title: `Open source: ${o.title}`, source: "GitHub", href: "/projects#open-source", text: `${o.title} (${o.note}, ${o.year}): ${o.description} ${o.href ?? ""}` });

  awards.forEach((a, i) =>
    add({ id: `award-${i}`, title: `Award: ${a.title}`, source: "Resume", href: "/awards#awards", text: `${a.title}, ${a.org}.${a.story ? ` What the team built: ${a.story}` : ""}${a.proof ? ` Code: ${a.proof}` : ""}` }),
  );
  // The resume's "Hackathon Winner (5×)" counts the four wins plus HackerRank Orchestrate; ideathons are separate.
  add({
    id: "awards-summary",
    title: "Hackathon record",
    source: "Resume",
    href: "/awards#awards",
    text: `Hackathon Winner (5×): ${awards.filter((a) => a.category === "win").map((a) => `${a.title.replace("Winner — ", "")} (${a.org})`).join(", ")}. Ideathons: ${awards.filter((a) => a.category === "ideathon").map((a) => `${a.title} (${a.org})`).join(", ")}.`,
  });

  add({ id: "certs", title: "Certifications", source: "LinkedIn", href: "/awards#certifications", text: `Certifications: ${certifications.map((c) => [c.title, c.org, c.date].filter(Boolean).join(", ")).join("; ")}.` });

  for (const e of educationList) add({ id: `edu-${slug(e.school)}`, title: `Education: ${e.school}`, source: "Resume", href: "/experience#education", text: `${e.degree} at ${e.school}, ${e.location}, ${e.period}.` });

  for (const k of knowledge) add({ id: k.id, title: k.title, text: k.text, href: k.href, source: k.source });

  return chunks;
}

function slug(s: string) {
  return s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

/** Short fingerprint of the corpus, stored in the index to detect stale embeddings. */
export function corpusHash(chunks: Chunk[]) {
  return createHash("sha256").update(JSON.stringify(chunks)).digest("hex").slice(0, 16);
}
