import { profile } from "@/data/profile";
import { OG_SIZE, ogImage } from "@/lib/og";

export const size = OG_SIZE;
export const contentType = "image/png";
export const alt = `${profile.name} — ${profile.roles[0]}`;

export default function Image() {
  return ogImage({ eyebrow: "Portfolio", title: profile.name, subtitle: profile.about[0] });
}
