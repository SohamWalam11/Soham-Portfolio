import createMDX from "@next/mdx";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  pageExtensions: ["ts", "tsx", "md", "mdx"],
  // The first version of the site (archive/site-v1) had these pages; send old links to their new homes.
  async redirects() {
    return [
      { source: "/overview", destination: "/", permanent: false },
      { source: "/experience", destination: "/about", permanent: false },
      { source: "/recruiter", destination: "/about", permanent: false },
      { source: "/evals", destination: "/works", permanent: false },
      { source: "/projects", destination: "/works", permanent: false },
      { source: "/log", destination: "/writing", permanent: false },
      { source: "/log/feed.xml", destination: "/writing", permanent: false },
    ];
  },
  images: {
    remotePatterns: [{ protocol: "https", hostname: "github.com" }, { protocol: "https", hostname: "avatars.githubusercontent.com" }],
  },
};

export default createMDX({})(nextConfig);
