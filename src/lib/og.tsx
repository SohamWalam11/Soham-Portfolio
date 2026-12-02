import { ImageResponse } from "next/og";
import { profile } from "@/data/profile";

export const OG_SIZE = { width: 1200, height: 630 };

/** Social preview card shared by every page: eyebrow, title, subtitle, name and avatar. */
export function ogImage({ eyebrow, title, subtitle }: { eyebrow: string; title: string; subtitle: string }) {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: 72,
          background: "#09090b",
          color: "#fafafa",
          backgroundImage: "radial-gradient(#27272a 1.5px, transparent 1.5px)",
          backgroundSize: "28px 28px",
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          <div style={{ fontSize: 28, color: "#a1a1aa", fontFamily: "monospace" }}>{eyebrow}</div>
          <div style={{ fontSize: 72, fontWeight: 700, letterSpacing: -2, lineHeight: 1.05 }}>{title}</div>
          <div style={{ fontSize: 32, color: "#a1a1aa", lineHeight: 1.3, maxWidth: 960 }}>{subtitle}</div>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={profile.avatar} width={72} height={72} style={{ borderRadius: 36 }} alt="" />
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ fontSize: 30, fontWeight: 600 }}>{profile.name}</div>
            <div style={{ fontSize: 24, color: "#a1a1aa" }}>{profile.roles[0]}</div>
          </div>
        </div>
      </div>
    ),
    OG_SIZE,
  );
}
