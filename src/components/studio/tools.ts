import { siPostgresql, siTensorflow } from "simple-icons";
import { BRANDS, type Brand } from "@/components/studio/brand";
import { projects } from "@/data/profile";

export type Tool = {
  brand: Brand;
  /** One line for the dock folder. */
  short: string;
  /** How I use it, for the tools page. */
  how: string;
  /** Project stack names that mean "used in this project". */
  match: string[];
  /** Projects that use it without listing it in their stack. */
  also?: string[];
  /** Jobs where I used it. */
  work?: string[];
};

/** The tools I ship with: shown in the dock's Tools folder and on /tools. */
export const TOOLS: Tool[] = [
  {
    brand: BRANDS.claude,
    short: "Default shipping workflow",
    how: "My default way to ship features at JREE. I keep the project's agent rules and report agent failures to the team. ROSFix and HostBound also run as MCP servers, so an AI assistant can use them.",
    match: ["Claude Code", "MCP"],
    also: ["jree", "rosfix"],
    work: ["EduBridge Learning"],
  },
  {
    brand: BRANDS.python,
    short: "ML, RAG, PyPI packages",
    how: "ML pipelines, RAG backends and agents, and the Python packages of ROSFix and HostBound on PyPI.",
    match: ["Python"],
    also: ["rosfix"],
    work: ["Choice TechLab", "InLighnX Tech Global"],
  },
  {
    brand: BRANDS.rust,
    short: "ROSFix, HostBound",
    how: "ROSFix's static analyser (18.68 ms per file across 38,917 files) and the HostBound sandbox library and CLI.",
    match: ["Rust"],
  },
  {
    brand: BRANDS.fastapi,
    short: "JREE backend",
    how: "JREE's backend: college onboarding, proctored exams, AI interviews and certificates, in production for 4,528 students.",
    match: ["FastAPI"],
    work: ["EduBridge Learning"],
  },
  {
    brand: BRANDS.nextjs,
    short: "JREE portals, this site",
    how: "JREE's student, college and admin portals, and this site.",
    match: ["Next.js"],
    work: ["EduBridge Learning"],
  },
  {
    brand: { name: "PostgreSQL", icon: siPostgresql },
    short: "JREE, Meridian",
    how: "JREE's main database, and the store behind Meridian's agents.",
    match: ["PostgreSQL"],
    work: ["EduBridge Learning"],
  },
  {
    brand: BRANDS.docker,
    short: "HostBound image",
    how: "HostBound ships a container image on GHCR; Veritas runs in Docker.",
    match: ["Docker"],
    also: ["hostbound"],
  },
  {
    brand: BRANDS.ros,
    short: "ROSFix, robot agents",
    how: "ROSFix checks ROS 2 workspaces for silent misconfigurations; the agentic robot runs on ROS 2 and Gazebo.",
    match: ["ROS2"],
  },
  {
    brand: BRANDS.wasm,
    short: "HostBound sandbox",
    how: "HostBound runs untrusted WebAssembly on Wasmtime with the guest's cost to the host bounded: 22 of 22 hostile guests contained.",
    match: ["WebAssembly", "WASI", "Wasmtime"],
  },
  {
    brand: BRANDS.hf,
    short: "ROSFix ranker, dataset",
    how: "ROSFix's learned fix ranker (69.5% accuracy vs 54.1% lexical) and its dataset are published there.",
    match: [],
    also: ["rosfix"],
  },
  {
    brand: { name: "TensorFlow", icon: siTensorflow },
    short: "Imaging CNNs",
    how: "Biomedical imaging CNNs with TensorFlow and Keras: 92% classification accuracy on 12K+ medical images.",
    match: ["TensorFlow"],
    work: ["InLighnX Tech Global"],
  },
];

/** Projects that use a tool: by stack name, plus the ones listed by hand. */
export function usedIn(t: Tool) {
  const names = t.match.map((m) => m.toLowerCase());
  return projects.filter((p) => t.also?.includes(p.slug) || p.stack.some((s) => names.includes(s.toLowerCase())));
}
