import { projects } from "@/data/profile";
import { OG_SIZE, ogImage } from "@/lib/og";

export const size = OG_SIZE;
export const contentType = "image/png";
export const alt = "Project";

export function generateStaticParams() {
  return projects.map((p) => ({ slug: p.slug }));
}

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const p = projects.find((x) => x.slug === slug);
  return ogImage({
    eyebrow: p ? `${p.kind} · ${p.year}` : "Project",
    title: p?.title ?? "Project",
    subtitle: p?.tagline ?? "",
  });
}
