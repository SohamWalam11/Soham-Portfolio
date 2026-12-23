import * as simpleIcons from "simple-icons";
import type { SimpleIcon } from "simple-icons";
import {
  BarChart3,
  Bot,
  Brain,
  ClipboardCheck,
  Code2,
  Cpu,
  Cloud,
  Database,
  FileSearch,
  Gauge,
  Search,
  TreePine,
  Globe,
  Layers,
  Navigation,
  Radar,
  Settings2,
  Sparkles,
  Workflow,
  type LucideIcon,
} from "lucide-react";

const bySlug = new Map<string, SimpleIcon>(
  Object.values(simpleIcons)
    .filter((v): v is SimpleIcon => typeof v === "object" && v !== null && "slug" in v)
    .map((icon) => [icon.slug, icon]),
);

/** Tech label -> Simple Icons slug (brand logo) or a Lucide icon when no brand logo exists. */
const ICONS: Record<string, string | LucideIcon> = {
  Python: "python",
  Rust: "rust",
  TypeScript: "typescript",
  JavaScript: "javascript",
  SQL: Database,
  Kotlin: "kotlin",
  FastAPI: "fastapi",
  "Cloudflare Workers": "cloudflareworkers",
  Cloudflare: "cloudflare",
  "Next.js": "nextdotjs",
  React: "react",
  "Node.js": "nodedotjs",
  Express: "express",
  Flask: "flask",
  PostgreSQL: "postgresql",
  Redis: "redis",
  "AWS S3": Cloud,
  PyTorch: "pytorch",
  TensorFlow: "tensorflow",
  Keras: "keras",
  "Scikit-Learn": "scikitlearn",
  "Deep Learning": Brain,
  "Feature Engineering": Sparkles,
  RAG: FileSearch,
  "RAG Evals": ClipboardCheck,
  LangChain: "langchain",
  LangGraph: "langgraph",
  CrewAI: "crewai",
  AutoGen: Bot,
  RAGAS: Gauge,
  Qdrant: "qdrant",
  ChromaDB: Layers,
  Milvus: "milvus",
  Bedrock: Cloud,
  Pandas: "pandas",
  NumPy: "numpy",
  SciPy: "scipy",
  Plotly: "plotly",
  "Power BI": BarChart3,
  Snowflake: "snowflake",
  Databricks: "databricks",
  ETL: Workflow,
  ROS2: "ros",
  Gazebo: Globe,
  Nav2: Navigation,
  LIDAR: Radar,
  RL: Bot,
  Docker: "docker",
  "CI/CD": "githubactions",
  MLOps: Settings2,
  Git: "git",
  // Tags used in Experience and Projects
  "AWS Bedrock": Cloud,
  Textract: FileSearch,
  "Step Functions": Workflow,
  Neptune: Database,
  "Cosmos DB": Database,
  Razorpay: "razorpay",
  "Flutter SDK": "flutter",
  CNN: Brain,
  "AI Agents": Bot,
  "Static Analysis": FileSearch,
  "Data Analysis": BarChart3,
  "Claude Code": "claude",
  XGBoost: TreePine,
  "Hybrid Search": Search,
  "Recall@k / MRR": Gauge,
  "Model Evaluation": Gauge,
  Streamlit: "streamlit",
  EDA: BarChart3,
  "A/B Testing": Gauge,
  // Project stacks
  WebAssembly: "webassembly",
  Wasmtime: "webassembly",
  WASI: "webassembly",
  MCP: "modelcontextprotocol",
  Rayon: Cpu,
  LSP: Code2,
  // Project links
  GitHub: "github",
  "Source on GitHub": "github",
  "Hugging Face": "huggingface",
  PyPI: "pypi",
  "Open VSX": "openvsx",
  npm: "npm",
  "docs.rs": "docsdotrs",
  "dev.to": "devdotto",
};

/** Near-black brand colors vanish in dark mode; render those with currentColor instead. */
function isTooDark(hex: string) {
  const n = parseInt(hex, 16);
  const [r, g, b] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  return 0.2126 * r + 0.7152 * g + 0.0722 * b < 60;
}

export function TechIcon({ name, className = "size-3.5" }: { name: string; className?: string }) {
  const entry = ICONS[name];
  if (!entry) return null;

  if (typeof entry !== "string") {
    const Lucide = entry;
    return <Lucide className={`${className} shrink-0`} aria-hidden="true" />;
  }

  const icon = bySlug.get(entry);
  if (!icon) return null;
  return (
    <svg
      viewBox="0 0 24 24"
      className={`${className} shrink-0`}
      fill={isTooDark(icon.hex) ? "currentColor" : `#${icon.hex}`}
      aria-hidden="true"
    >
      <path d={icon.path} />
    </svg>
  );
}
