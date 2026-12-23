// All portfolio content lives here. Edit this file to update the site.

export const profile = {
  name: "Soham Walam",
  initials: "SW",
  // Direct avatar URL (github.com/<user>.png redirects here), so the image optimizer fetches it in one hop.
  avatar: "https://avatars.githubusercontent.com/u/147302133?v=4",
  roles: ["Full Stack AI Engineer", "Agentic AI Builder", "Rust & ROS2 Tooling", "Open-Source Contributor"],
  location: "Mumbai, India",
  email: "soham.walam2005@gmail.com",
  currentRole: { title: "Full Stack AI Intern", company: "EduBridge Learning" },
  education: "B.Tech CSE (Data Science) @ DJSCE",
  github: "https://github.com/SohamWalam11",
  githubUsername: "SohamWalam11",
  linkedin: "https://www.linkedin.com/in/soham-walam-b82446296",
  devto: "https://dev.to/sohamwalam11",
  // Package registry profiles shown in the header (logo = official color logo in public/logos/)
  registries: [
    { label: "crates.io", href: "https://crates.io/users/SohamWalam11", logo: "/logos/cargo.png" },
    { label: "PyPI", href: "https://pypi.org/user/SohamW11/", logo: "/logos/pypi.svg" },
    { label: "Hugging Face", href: "https://huggingface.co/SohamW11", logo: "/logos/huggingface.svg" },
    { label: "npm", href: "https://www.npmjs.com/~sohamw11", logo: "/logos/npm.svg" },
    { label: "VS Code Marketplace", href: "https://marketplace.visualstudio.com/publishers/rosfix", logo: "/logos/vscode-marketplace.svg" },
    { label: "Open VSX", href: "https://open-vsx.org/namespace/rosfix", logo: "/logos/openvsx.svg" },
  ],
  resume: "/resume.pdf",
  // Booking link for the contact sheet (e.g. https://cal.com/your-name). Leave "" to hide "Book a call".
  calLink: "",
  // Shown as a badge in the profile header; set to "" to hide.
  status: "Open to opportunities",
  // "Now" section: what you're working on this month. Keep it current.
  now: {
    updated: "Dec 2026",
    items: [
      "Shipping JREE at EduBridge Learning: proctored exams, AI interviews and college onboarding.",
      "Maintaining ROSFix: new rules, the learned fix ranker and the LSP server.",
      "Final year of B.Tech (Data Science) at DJSCE.",
    ],
  },
  about: [
    "I build AI systems that ship: production RAG backends, proctored exam platforms, multi-agent workspaces and static-analysis tooling for robotics.",
    "Currently at EduBridge Learning, building JREE, a live job-readiness platform, end to end with FastAPI, Next.js, PostgreSQL and AWS. In production it has examined 4,528 students across 4 colleges. Before that I built regulatory-intelligence RAG on AWS at Choice TechLab.",
    "On the side I maintain ROSFix, a Rust static-analysis CLI for ROS2, and contribute to open-source computer vision libraries. 5× hackathon winner.",
  ],
};

export const techStack: { group: string; items: string[] }[] = [
  { group: "Languages", items: ["Python", "Rust", "TypeScript", "JavaScript", "SQL", "Kotlin"] },
  { group: "Web, Backend & Tools", items: ["FastAPI", "Next.js", "React", "Node.js", "Express", "Flask", "PostgreSQL", "Redis", "AWS S3", "Claude Code"] },
  { group: "Machine Learning", items: ["PyTorch", "TensorFlow", "Keras", "Scikit-Learn", "XGBoost", "Deep Learning", "Model Evaluation", "Feature Engineering"] },
  { group: "GenAI & Agents", items: ["RAG", "Hybrid Search", "Recall@k / MRR", "RAG Evals", "LangChain", "LangGraph", "CrewAI", "AutoGen", "RAGAS", "Qdrant", "ChromaDB", "Milvus", "Bedrock"] },
  { group: "Data & BI", items: ["Pandas", "NumPy", "SciPy", "Plotly", "Power BI", "Snowflake", "Databricks", "ETL"] },
  { group: "Robotics & DevOps", items: ["ROS2", "Gazebo", "Nav2", "LIDAR", "RL", "Docker", "CI/CD", "MLOps", "Git"] },
];

export type Experience = {
  company: string;
  location: string;
  current?: boolean;
  /** Logo in public/logos/companies/; initials are shown when absent. */
  logo?: string;
  /** Optional clickable diagram of a system built in this role. */
  flow?: { title: string; steps: FlowStep[] };
  positions: {
    title: string;
    period: string;
    type: string;
    bullets: string[];
    skills: string[];
  }[];
};

export const experience: Experience[] = [
  {
    company: "EduBridge Learning",
    location: "Mumbai",
    current: true,
    logo: "/logos/companies/edubridge.png",
    positions: [
      {
        title: "Full Stack AI Intern",
        period: "Aug 2026 – Present",
        type: "Internship",
        bullets: [
          "Built core parts of JREE, a live job-readiness platform (FastAPI, Next.js, PostgreSQL, AWS S3), through its production release: college onboarding, proctored exam, AI interview, certificates and portals. In production (Aug–Dec 2026) it served 4 colleges, examined 4,528 students and scored 4,340 answers across 215 AI interviews.",
          "Shipped features with Claude Code as the default workflow; kept the project's agent rules and reported agent failures to the team (e.g. a misplaced code hunk caught by testing commits in isolation).",
          "Built Riya, a help chatbot grounded in JREE's help content and the student's own result. On an 82-question labelled eval drawn from 10,900 real user questions, hybrid BM25 + MiniLM search raised Recall@5 from 91.5% to 96.3% and MRR@10 from 0.75 to 0.85, while cutting prompt context by 95%.",
          "Proposed an in-house interview engine to replace Gemini API scoring: designed-check passes rose from 24/85 to 75/85; in the November 2026 benchmark it ranked 100% of answer pairs right vs Gemini's 97%, passed 10/10 voice tests vs 7/10, and scored in under 0.5 s vs about 18 s, on JREE's own servers.",
          "Designed college onboarding (AISHE register and GSTIN verification, principal and sales review, consent-based student invitations, MoU e-signing on Xodo Sign) and exam integrity (rule-based certification, proctoring signals, per-microphone noise thresholds, voice and identity gates, AI-tool guards, a locked desktop exam app).",
          "Improved production reliability with power-cut exam recovery and 30-second interview video uploads to S3; integrated a signed partner result webhook with retries, Razorpay with UPI reconciliation and SSO to SahiCareer.",
          "Built a question import pipeline mapping 35.9k+ questions to the exam blueprint, role-based skill scoring, and college report exports to PDF, Excel and Power BI.",
          "Initiated practical skills tests (breadboard, code sandbox), English LSRW scoring and a rough-work pad.",
        ],
        skills: ["FastAPI", "Next.js", "PostgreSQL", "AWS S3", "RAG", "Hybrid Search", "Recall@k / MRR", "Claude Code", "Razorpay", "Power BI"],
      },
    ],
  },
  {
    company: "Choice TechLab",
    location: "Mumbai",
    logo: "/logos/companies/choice.png",
    flow: {
      title: "Regulatory RAG pipeline",
      steps: [
        { label: "Ingest", detail: "3,581 SEBI documents", parts: ["Amazon S3", "Textract OCR", "Step Functions", "ECS/Fargate", "Validation", "Metadata extraction", "Chunking", "Embeddings"] },
        { label: "Retrieve", detail: "Vector + graph retrieval", parts: ["Milvus vector search", "Amazon Neptune graph", "Reranking", "ElastiCache Redis top-k cache"] },
        { label: "Reason", detail: "Generation on Amazon Bedrock", parts: ["Amazon Bedrock", "Agentic workflows"] },
        { label: "Validate", detail: "Answers are checked against sources", parts: ["Validation step"] },
        { label: "Cite", detail: "Every answer points to its source", parts: ["Citation-grounded answers"] },
      ],
    },
    positions: [
      {
        title: "Artificial Intelligence Intern",
        period: "Jan 2026 – Jun 2026",
        type: "Internship",
        bullets: [
          "Architected and deployed a production RAG backend for regulatory intelligence: semantic retrieval, reranking, citation-grounded generation and agentic workflows on AWS.",
          "Built an ingestion and indexing pipeline for 3,581 SEBI regulatory documents using S3, Textract, Step Functions and ECS/Fargate for OCR, validation, metadata extraction, chunking and embeddings.",
          "Designed vector + graph retrieval with Milvus and Amazon Neptune to capture semantic and regulatory relationships across the corpus.",
          "Implemented retrieval → reasoning → validation → citation workflows on Amazon Bedrock, grounding answers in verifiable sources.",
          "Added ElastiCache for Redis as a top-k retrieval cache to cut redundant vector-search calls.",
        ],
        skills: ["AWS Bedrock", "Milvus", "Neptune", "Textract", "Step Functions", "Redis"],
      },
    ],
  },
  {
    company: "InLighnX Tech Global",
    location: "Remote",
    positions: [
      {
        title: "AI & ML Intern",
        period: "Jul 2025 – Aug 2025",
        type: "Internship",
        bullets: [
          "Built end-to-end biomedical imaging pipelines (preprocessing, feature extraction, CNN classifiers) on 12K+ medical images, achieving 92% classification accuracy with TensorFlow and Keras.",
          "Built an XGBoost demand forecasting pipeline with 88% forecast accuracy (MAPE-based), beating a seasonal baseline by 13.5% across multiple forecast horizons; used feature engineering and interpretability analysis to find key demand drivers.",
          "Developed a traffic sign classifier reaching 87% accuracy, comparing classical ML models with CNN architectures.",
        ],
        skills: ["TensorFlow", "Keras", "CNN", "XGBoost", "Feature Engineering"],
      },
    ],
  },
  {
    company: "Prasunet Foundation",
    location: "Remote",
    positions: [
      {
        title: "Data Analyst Intern",
        period: "Feb 2025 – Apr 2025",
        type: "Internship",
        bullets: [
          "Developed statistical analysis pipelines using Pandas and SciPy to model customer behavior patterns; applied hypothesis testing and A/B analysis frameworks to validate content-consumption insights, delivering actionable stakeholder recommendations.",
          "Deployed production-ready interactive Streamlit dashboards with Plotly for non-technical business teams; conducted EDA to surface data-driven content strategy decisions.",
        ],
        skills: ["Pandas", "SciPy", "A/B Testing", "Streamlit", "Plotly", "EDA"],
      },
    ],
  },
];

/** One step of a clickable "how it works" diagram; `parts` appear when the step is opened. */
export type FlowStep = { label: string; detail?: string; parts?: string[] };

/** Interactive demos a project page can show (see components/project-detail.tsx). */
export type DemoId =
  | "rosfix-compare"
  | "rosfix-playground"
  | "rosfix-graph"
  | "rosfix-ranker"
  | "rosfix-vscode"
  | "hostbound-audit"
  | "jree-noise"
  | "jree-power-cut"
  | "jree-scorer"
  | "jree-riya-eval";

/** Where a package is published; drives the icon and which live API is asked (getPackageStats). */
export type Registry = "crates" | "pypi" | "npm" | "vscode" | "openvsx" | "hf-model" | "hf-dataset";

/** Every published artifact, grouped on the site by project. */
export const published: { project: string; registry: Registry; id: string; href: string; about: string }[] = [
  { project: "rosfix", registry: "crates", id: "rosfix", href: "https://crates.io/crates/rosfix", about: "The CLI, language server and MCP server" },
  { project: "rosfix", registry: "pypi", id: "rosfix", href: "https://pypi.org/project/rosfix/", about: "Same binary, adds `ros2 rosfix`" },
  { project: "rosfix", registry: "vscode", id: "rosfix.rosfix", href: "https://marketplace.visualstudio.com/items?itemName=rosfix.rosfix", about: "VS Code extension: findings as you type, quick fixes" },
  { project: "rosfix", registry: "openvsx", id: "rosfix/rosfix", href: "https://open-vsx.org/extension/rosfix/rosfix", about: "The extension for Cursor, VSCodium and Windsurf" },
  { project: "rosfix", registry: "hf-model", id: "SohamW11/rosfix-assist", href: "https://huggingface.co/SohamW11/rosfix-assist", about: "Learned fix ranker weights" },
  { project: "rosfix", registry: "hf-dataset", id: "SohamW11/rosfix-knowledge-packs", href: "https://huggingface.co/datasets/SohamW11/rosfix-knowledge-packs", about: "Knowledge packs from 58 upstream ROS 2 repos" },
  { project: "rosfix", registry: "crates", id: "rosfix-model", href: "https://crates.io/crates/rosfix-model", about: "Runtime for the downloadable assist models" },
  { project: "rosfix", registry: "crates", id: "rosfix-plugin", href: "https://crates.io/crates/rosfix-plugin", about: "Write rules as WebAssembly plugins in Rust" },
  { project: "rosfix", registry: "npm", id: "rosfix-plugin", href: "https://www.npmjs.com/package/rosfix-plugin", about: "Write rules as plugins in JavaScript or TypeScript" },
  { project: "hostbound", registry: "crates", id: "hostbound", href: "https://crates.io/crates/hostbound", about: "The sandbox library" },
  { project: "hostbound", registry: "pypi", id: "hostbound", href: "https://pypi.org/project/hostbound/", about: "Python bindings" },
  { project: "hostbound", registry: "crates", id: "hostbound-cli", href: "https://crates.io/crates/hostbound-cli", about: "`hostbound run`, `audit`, `infer`, `mcp`" },
  { project: "hostbound", registry: "crates", id: "wasm-hostile", href: "https://crates.io/crates/wasm-hostile", about: "The 22 hostile guests, for any embedder" },
];

/** One measured evaluation. `before` is the baseline (named in brackets when it isn't an earlier version). */
export type EvalCard = {
  title: string;
  setup: string;
  metrics: { label: string; before?: string; after: string }[];
  /** Head-to-head instead of before → after: column names for `before` and `after`. */
  vs?: [string, string];
  failures?: string[];
  href?: string;
};

export type Incident = { title: string; problem: string; fix: string };

export type Project = {
  slug: string;
  title: string;
  tagline: string;
  year: string;
  kind: string;
  stack: string[];
  description: string[];
  /** Shown on the Overview "Featured work" card. */
  featured?: { value: string; label: string };
  /** Headline numbers on the project page. `how` (and `source`) open as a receipt: how the number was measured. */
  highlights?: { value: string; label: string; how?: string; source?: { label: string; href: string } }[];
  /** Eval cards: what was measured, on what, before and after, and what failed. */
  evals?: EvalCard[];
  /** "What broke": real problems met in production or release, and the fix. */
  incidents?: Incident[];
  /** Step-by-step "how it works" diagram on the project page. */
  flow?: { title: string; steps: FlowStep[] };
  /** Extra write-up sections on the project page. */
  sections?: { heading: string; body: string[] }[];
  links?: { label: string; href: string }[];
  /** Install commands with copy buttons (from the project's README). */
  install?: { label: string; command: string }[];
  /** Example commands shown in a terminal block (from the project's README). */
  usage?: { command: string; comment: string }[];
  /** One-sentence pull-quote shown large on the project page. */
  quote?: string;
  /** Interactive demos, shown in this order. */
  demos?: DemoId[];
  /** Registry names for live download stats. */
  packages?: { crate?: string; pypi?: string; hfModel?: string; hfNote?: string };
};

export const projects: Project[] = [
  {
    slug: "rosfix",
    title: "ROSFix",
    tagline: "Static analysis and auto-remediation for ROS 2, written in Rust.",
    year: "2026",
    kind: "Open source",
    stack: ["Rust", "Rayon", "Static Analysis", "ROS2", "LSP"],
    description: [
      "A static checker for ROS 2 misconfigurations that fail silently: a parameter under the wrong node key, a remap that matches nothing, a RELIABLE subscriber that never hears a BEST_EFFORT publisher. 139 rules in 23 agents, resolving the launch graph the way ROS 2 would and linking every node to its source.",
      "Ships everywhere a ROS developer works: crates.io, PyPI, Docker, prebuilt binaries, a VS Code extension on the Marketplace and Open VSX, a GitHub Action, a language server and an MCP server for AI assistants. Rule plugins run sandboxed in HostBound, with SDKs on crates.io and npm.",
      "Parallel scanning, verified auto-fixes, SARIF CI reports, a GitHub Action and an LSP server. Benchmarked on 38,917 files across 12 ROS2 repos at 18.68 ms/file, catching 161/161 injected faults.",
      "Ships a 1.3 KB learned fix ranker compiled into the binary (69.5% vs 54.1% lexical accuracy, 4× fewer wrong picks). A field study of 826 ROS2 Jazzy repos found real bugs in webots_ros2, flexbe and py_trees_ros.",
    ],
    featured: { value: "161/161", label: "injected faults detected" },
    highlights: [
      {
        value: "139",
        label: "rules in 23 agents",
        how: "20 domain agents (params, topics, executor, control, packaging, launch, simtime, QoS, Nav2, lifecycle, TF, network, security, MoveIt, URDF, gz bridge, ROS 1 leftovers, interfaces, API, localization), plus plugins, custom team rules and core.",
        source: { label: "Source on GitHub", href: "https://github.com/SohamWalam11/RosFix" },
      },
      {
        value: "18.68 ms",
        label: "per file, 38,917 files",
        how: "Speed benchmark over 38,917 files in 12 ROS 2 codebases, including PX4, Autoware, MoveIt2, Navigation2, RMF and ros2_control.",
        source: { label: "Source on GitHub", href: "https://github.com/SohamWalam11/RosFix" },
      },
      {
        value: "161/161",
        label: "injected faults detected",
        how: "Detection was run against 161 deliberately injected faults; every one was reported.",
        source: { label: "Source on GitHub", href: "https://github.com/SohamWalam11/RosFix" },
      },
      {
        value: "826",
        label: "ROS2 Jazzy repos studied",
        how: "A field-study scan of 826 ROS 2 Jazzy repositories. It found real bugs in webots_ros2, flexbe and py_trees_ros.",
      },
    ],
    evals: [
      {
        title: "Learned fix ranker",
        setup: "Picks between candidate fixes for misspelled ROS parameter names. Trained on misspellings of real names from ROSFix's knowledge packs; some cases leave the right answer out, so it learns to abstain.",
        metrics: [
          { label: "Accuracy", before: "54.1% (lexical)", after: "69.5%" },
          { label: "Wrong picks", after: "4× fewer than lexical" },
          { label: "Size", after: "1.3 KB, compiled into the binary" },
        ],
        failures: [
          "A larger optional model (int8 transformer, 1.5–23 M parameters) was not released: in one fold it got 9 right with 25 wrong edits, where the built-in ranker got 738 right with 7 wrong.",
          "The training cases are synthetic and their surrounding code adds little, so the next step is training data with real context.",
        ],
        href: "/writing/fix-ranker-in-a-rust-binary",
      },
      {
        title: "Fault injection and speed",
        setup: "12 ROS 2 codebases, including PX4, Autoware, MoveIt2, Navigation2, RMF and ros2_control: 38,917 files.",
        metrics: [
          { label: "Injected faults detected", after: "161/161" },
          { label: "Time per file", after: "18.68 ms" },
        ],
      },
    ],
    incidents: [
      {
        title: "Stack overflows on deeply nested code",
        problem: "The recursive AST traversal overflowed the stack on deeply nested source files.",
        fix: "v0.1.2 rewrote the traversal from recursive to iterative, and skips build, install and target directories.",
      },
    ],
    flow: {
      title: "How it works",
      steps: [
        { label: "Scan", detail: "Parallel file scanning with Rayon" },
        { label: "Detect", detail: "139 rules in 23 agents: params, topics, QoS, executor, control, launch, Nav2, TF, security and more" },
        { label: "Rank fixes", detail: "1.3 KB learned ranker compiled into the binary" },
        { label: "Verify", detail: "Auto-fixes are verified before they are offered" },
        { label: "Report", detail: "CLI, SARIF for CI, GitHub Action, LSP server" },
      ],
    },
    sections: [
      {
        heading: "Learned fix ranker",
        body: [
          "When a rule has more than one candidate fix, a 1.3 KB learned ranker picks one. It is compiled into the binary, so ranking needs no network or runtime model.",
          "It reaches 69.5% accuracy against 54.1% for lexical matching and makes 4× fewer wrong picks. The weights are published on Hugging Face.",
        ],
      },
      {
        heading: "Field study",
        body: [
          "A scan of 826 ROS2 Jazzy repositories found real bugs in webots_ros2, flexbe and py_trees_ros.",
          "The speed benchmark covered 12 ROS 2 codebases, including PX4, Autoware, MoveIt2, Navigation2, RMF and ros2_control.",
        ],
      },
      {
        heading: "Release history",
        body: [
          "v0.1.0: the first static-analysis release. Parsers for C++, Python, XML, YAML and URDF; checks for shadow-code QoS overrides, subscriber callback deadlocks, lifecycle transitions, URDF joint limits and Nav2 costmap hazards; parallel scanning with Rayon; CLI, JSON and SARIF v2.1.0 output.",
          "v0.1.2: engine hardening. AST traversal rewritten from recursive to iterative to stop stack overflows on deeply nested code, stricter SARIF for GitHub CodeQL, and build/install/target directories skipped.",
          "v0.2.0: a multi-agent repair system on tokio. Detected errors go onto a thread-safe blackboard, where seven expert agents (Kinematics, Executor, Security, QoS, Lifecycle, BuildSystem, Semantic) claim and fix them.",
          "v0.2.2: a four-stage autonomous fix loop (patch synthesis, colcon build verification, automated testing, atomic apply to disk) and a terminal tree view of diagnostics.",
          "v0.3.1: the VS Code extension on the VS Code Marketplace and Open VSX, an offline dashboard (also in the terminal), plugin SDKs published with each release, and a listing in the MCP Registry.",
          "v0.3.2: knowledge packs from 58 upstream repositories (up from 9): the Jazzy pack describes 136 packages, 315 executables and 12,999 parameter declarations, so nodes from installed packages are checked without their source.",
        ],
      },
      {
        heading: "Why I built it",
        body: [
          "I started learning Rust in January 2025. A robot's behaviour is spread across C++, Python, YAML, XML launch files and URDFs, and most tools check each file type on its own, so configuration drift slips through. ROSFix analyses the whole workspace at once, like a compiler rather than a linter.",
        ],
      },
    ],
    links: [
      { label: "GitHub", href: "https://github.com/SohamWalam11/RosFix" },
      { label: "crates.io", href: "https://crates.io/crates/rosfix" },
      { label: "PyPI", href: "https://pypi.org/project/rosfix/" },
      { label: "VS Code Marketplace", href: "https://marketplace.visualstudio.com/items?itemName=rosfix.rosfix" },
      { label: "Open VSX", href: "https://open-vsx.org/extension/rosfix/rosfix" },
      { label: "Hugging Face", href: "https://huggingface.co/SohamW11/rosfix-assist" },
      { label: "Knowledge packs", href: "https://huggingface.co/datasets/SohamW11/rosfix-knowledge-packs" },
      { label: "Website", href: "https://sohamwalam11.github.io/RosFix/" },
    ],
    install: [
      { label: "PyPI", command: "pip install rosfix" },
      { label: "crates.io", command: "cargo install rosfix" },
      { label: "VS Code", command: "code --install-extension rosfix.rosfix" },
      { label: "Docker", command: 'docker run --rm -v "$PWD:/ws" ghcr.io/sohamwalam11/rosfix:jazzy-lite /ws' },
      { label: "GitHub Action", command: "uses: SohamWalam11/RosFix@v0.3.2" },
    ],
    usage: [
      { command: "rosfix", comment: "analyse the workspace in the current directory" },
      { command: "rosfix fix", comment: "preview verified automatic fixes as a diff" },
      { command: "rosfix check --format sarif -o rosfix.sarif", comment: "for GitHub code scanning" },
      { command: "rosfix graph --format mermaid", comment: "resolved launch graph" },
      { command: "rosfix why amcl -p laser_max_range", comment: "where a parameter comes from, and which value wins" },
      { command: "rosfix lsp", comment: "language server: findings as you type (used by the VS Code extension)" },
      { command: "claude mcp add rosfix -- rosfix mcp /path/to/ws", comment: "MCP server for AI assistants" },
    ],
    quote: "161 of 161 injected faults detected, across 38,917 files at 18.68 ms per file.",
    demos: ["rosfix-playground", "rosfix-vscode", "rosfix-compare", "rosfix-graph", "rosfix-ranker"],
    packages: {
      crate: "rosfix",
      pypi: "rosfix",
      hfModel: "SohamW11/rosfix-assist",
      hfNote: "Learned fix ranker: 69.5% accuracy vs 54.1% lexical, 4× fewer wrong picks.",
    },
  },
  {
    slug: "hostbound",
    title: "HostBound",
    tagline: "Run untrusted WebAssembly on Wasmtime with the guest's cost to the host bounded.",
    year: "2026",
    kind: "Open source",
    stack: ["Rust", "Wasmtime", "WebAssembly", "WASI", "Python", "MCP"],
    description: [
      "A Rust library, CLI and Python package that runs untrusted WebAssembly on Wasmtime with strict, validated limits: CPU fuel, wall-clock time, memory, tables, handles, and the data a guest can make the host copy or allocate.",
      "Wasmtime isolates guest memory well, but a guest can still make the host allocate, generate data, hold handles or block a thread through WASI. HostBound closes that gap with strict defaults, one byte budget shared by guest and host allocations, a timeout that also stops blocked WASI calls, and import checks before any guest code runs.",
      "Ships hostile, a suite of 22 attack guests that any embedder can run. A typical Wasmtime embedding, Extism and boxwren each contain 16 of 22; HostBound contains all 22. It also runs as an MCP server, so an AI agent can run code it wrote with hard limits and signed receipts.",
    ],
    featured: { value: "22/22", label: "hostile guests contained" },
    highlights: [
      {
        value: "22/22",
        label: "hostile guests contained",
        how: "The hostile suite's 22 attack guests, run against a typical hand-written Wasmtime embedding (16/22), Extism 1.41.0 (16/22), boxwren 0.2.5 (16/22) and HostBound (22/22). The 6 differences are host-side WASI limits left at Wasmtime's defaults, and WASI linked synchronously.",
        source: { label: "Source on GitHub", href: "https://github.com/SohamWalam11/HostBound" },
      },
      {
        value: "16–17 µs",
        label: "p50 per run, precompiled",
        how: "Empty WASI command, 300 calls after 20 warm-ups, GitHub-hosted ubuntu-latest runner, ranges over 3 runs. Extism: 149–167 µs; boxwren: 66 µs.",
        source: { label: "Source on GitHub", href: "https://github.com/SohamWalam11/HostBound" },
      },
      {
        value: "0",
        label: "WASI test programs broken by the defaults",
        how: "The 72 prebuilt wasm32-wasip1 programs of the WASI test suite: 67 pass under both HostBound and plain Wasmtime, none fail only under HostBound, and 5 fail under both (symlinks need a Windows privilege).",
        source: { label: "Source on GitHub", href: "https://github.com/SohamWalam11/HostBound" },
      },
      {
        value: "256",
        label: "WASI handles by default (Wasmtime: 1,000,000)",
        how: "Default limits compared with Wasmtime 51: 256 resource-table entries vs 1,000,000; 1 MiB hostcall fuel vs 128 MiB; 64 KiB random_get vs 64 MiB; 16 MiB module cap vs unlimited.",
      },
    ],
    evals: [
      {
        title: "Hostile guests: who contains them",
        setup: "22 attack guests, each tool set as close to HostBound's WASI profile as its API allows: 500M fuel, 1 s timeout, 64 MiB memory, one writable preopen. Identical across three runs.",
        metrics: [
          { label: "Typical Wasmtime embedder", after: "16 / 22" },
          { label: "Extism 1.41.0", after: "16 / 22" },
          { label: "boxwren 0.2.5", after: "16 / 22" },
          { label: "HostBound", before: "16 / 22 (others)", after: "22 / 22" },
        ],
        failures: [
          "What got through elsewhere: a 50M-element table, a 20 MiB module, a 32 MiB host copy, a 32 MiB random_get, a handle flood and a 1-hour poll_oneoff sleep.",
          "Full language runtimes don't fit the defaults: Python 3.12 (25 MiB module) and Ruby 3.2 need a larger policy, which HostBound names in its refusal.",
        ],
      },
      {
        title: "Runtime CLIs on Linux (scoreboard)",
        setup: "The same 22 guests under each runtime's CLI with its documented limit flags, on a GitHub-hosted runner, 5 s timeout. Each runtime must first run a harmless control module. Re-run monthly.",
        metrics: [
          { label: "HostBound 0.1.4", after: "22 / 22" },
          { label: "Wasmtime 51, every host-side limit", after: "21 / 22" },
          { label: "WasmEdge 0.17.1", after: "16 / 22" },
          { label: "wazero 1.12.0", after: "15 / 22" },
          { label: "Wasmer 7.6.0", after: "14 / 22" },
        ],
      },
    ],
    flow: {
      title: "How it works",
      steps: [
        { label: "Policy", detail: "Strict defaults; validate() reports every bad field at once" },
        { label: "Compile", detail: "Module-size cap and import checks; a rejected module runs no code", parts: ["Out-of-process compilation available"] },
        { label: "Run", detail: "Fuel, timeout that also drops blocked WASI calls, one shared byte budget", parts: ["Guest memory, tables and host allocations draw from one quota", "A SharedBudget bounds many sandboxes together"] },
        { label: "Report", detail: "Exit code, violation, stdout, fuel used, peak memory", parts: ["Signed run receipts", "Record and replay"] },
      ],
    },
    sections: [
      {
        heading: "Why it exists",
        body: [
          "In 2026 Wasmtime published several advisories for guest-driven host resource exhaustion: WASI resource exhaustion, record lifting that could allocate past the hostcall fuel limit, and handle tables charged to no limit. The fixes added limits but kept the defaults permissive so existing embedders would not break.",
          "HostBound turns those limits on by default for any embedding that uses it, and gives embedders a test suite to check their own setup.",
        ],
      },
      {
        heading: "Sandbox for AI agents",
        body: [
          "hostbound mcp is a Model Context Protocol server: an agent can run code it wrote, compiled to WebAssembly, under hard limits. A request can lower the limits but never raise them or add directories, network or host functions.",
          "Guest output is labelled as untrusted with the module's SHA-256, results can carry signed receipts, and a seeded run can be replayed exactly.",
        ],
      },
    ],
    links: [
      { label: "GitHub", href: "https://github.com/SohamWalam11/HostBound" },
      { label: "crates.io", href: "https://crates.io/crates/hostbound" },
      { label: "PyPI", href: "https://pypi.org/project/hostbound/" },
      { label: "docs.rs", href: "https://docs.rs/hostbound" },
    ],
    install: [
      { label: "crates.io", command: "cargo add hostbound" },
      { label: "CLI", command: "cargo install hostbound-cli" },
      { label: "PyPI", command: "pip install hostbound" },
      { label: "Docker", command: 'docker run --rm -i -v "$PWD:/work" ghcr.io/sohamwalam11/hostbound run app.wasm' },
    ],
    usage: [
      { command: "hostbound run app.wasm --wasi --dir ./data:/data", comment: "run a module under the default policy" },
      { command: "hostbound audit", comment: "the 22 hostile guests against a policy" },
      { command: "hostbound infer plugin.wasm", comment: "smallest policy that admits a module" },
      { command: "hostbound mcp", comment: "MCP server: sandboxed code runs for AI agents" },
    ],
    quote: "22 of 22 hostile guests contained, where a typical Wasmtime embedder, Extism and boxwren each stop 16.",
    demos: ["hostbound-audit"],
    packages: { crate: "hostbound", pypi: "hostbound" },
  },
  {
    slug: "jree",
    title: "JREE",
    tagline: "A live job-readiness platform: onboarding, proctored exams, AI interviews and certificates.",
    year: "2026",
    kind: "Work · EduBridge Learning",
    stack: ["FastAPI", "Next.js", "PostgreSQL", "AWS S3", "Cloudflare Workers", "RAG", "Razorpay", "Power BI"],
    description: [
      "Built core parts of JREE through its production release: college onboarding, proctored exam, AI interview, certificates and portals.",
      "In production (Aug–Dec 2026) it served 4 colleges, examined 4,528 students and scored 4,340 answers across 215 AI interviews.",
      "Question import pipeline mapping 35.9k+ questions to the exam blueprint, with role-based skill scoring and college reports in PDF, Excel and Power BI.",
    ],
    featured: { value: "35.9k+", label: "questions mapped to the exam blueprint" },
    highlights: [
      { value: "4,528", label: "students examined", how: "Production use between August and December 2026, across 4 colleges." },
      { value: "215", label: "AI interviews, 4,340 answers scored", how: "AI interviews run in production between August and December 2026; 4,340 answers were scored." },
      { value: "35.9k+", label: "questions mapped", how: "Questions imported and mapped to the exam blueprint by the question import pipeline." },
      {
        value: "< 0.5 s",
        label: "in-house interview scoring (Gemini: ~18 s)",
        how: "Our own scoring engine, on JREE's servers: 100% of 109 answer pairs ranked right vs Gemini's 97%, 10/10 voice tests vs 7/10. November 2026 benchmark, in test mode.",
      },
      {
        value: "96.3%",
        label: "Riya Recall@5 (from 91.5%)",
        how: "An 82-question labelled eval drawn from 10,900 real user questions. Hybrid BM25 + MiniLM search raised Recall@5 from 91.5% to 96.3%.",
      },
    ],
    evals: [
      {
        title: "Our interview engine vs Gemini",
        setup: "Both scorers marked the same answers: 18 written answers to one interview question (none used to build the engine), 7 one-change trick tests and 10 voice recordings. Gemini 3.6 Flash, the model JREE runs in production, got its production instructions. November 2026.",
        vs: ["Gemini", "JREE engine"],
        metrics: [
          { label: "Better answer ranked higher (109 pairs)", before: "97%", after: "100%" },
          { label: "Trick and sanity tests", before: "16 / 16", after: "16 / 16" },
          { label: "Voice delivery tests", before: "7 / 10", after: "10 / 10" },
          { label: "Time to score an answer", before: "~18 s (36 s worst)", after: "< 0.5 s" },
          { label: "Same answer, same score", before: "Up to 40 pts apart", after: "Always" },
          { label: "Runs on", before: "External API", after: "JREE servers" },
          { label: "Student data leaves JREE", before: "Yes", after: "No" },
        ],
        failures: [
          "Hinglish and team (\"we\") answers: story structure is not always recognised, so Clarity scores up to 37 points too low. Fix in progress.",
          "Unsure answers get too much Context credit. Agreement with Gemini is 0.92 on Context and Confidence but 0.75 on Clarity.",
          "Agreement with Gemini is not accuracy. The engine runs alongside Gemini in test mode and affects no student until trained human raters confirm it.",
        ],
      },
      {
        title: "Riya retrieval",
        setup: "An 82-question labelled eval drawn from 10,900 real user questions, comparing the old search with hybrid BM25 + MiniLM search.",
        metrics: [
          { label: "Recall@5", before: "91.5%", after: "96.3%" },
          { label: "MRR@10", before: "0.75", after: "0.85" },
          { label: "Prompt context", after: "95% smaller" },
        ],
      },
    ],
    incidents: [
      {
        title: "One noise threshold for every microphone",
        problem: "A single noise threshold flagged some students constantly and missed others.",
        fix: "Per-microphone noise thresholds.",
      },
      {
        title: "Power cuts mid-exam",
        problem: "Real colleges lose power during exams, which would have forced students to start over.",
        fix: "Power-cut exam recovery: a student who loses power resumes instead of starting over.",
      },
      {
        title: "Interview video on weak networks",
        problem: "Uploading the whole interview video as one large file at the end is fragile on weak college networks.",
        fix: "Interview video is uploaded to S3 in 30-second chunks.",
      },
      {
        title: "A coding agent misplaced a code hunk",
        problem: "While shipping with Claude Code, an agent put a hunk of code in the wrong place.",
        fix: "Testing commits in isolation caught it, and the failure was reported to the team alongside the project's agent rules.",
      },
      {
        title: "A security audit before scale",
        problem: "An audit raised 72 findings (0 critical, 3 high): reset and invite links that could act as logins, missing college data-scope checks, and interview transcripts reachable from the browser.",
        fix: "Fixed the confirmed findings: purpose-scoped tokens, college data-scope checks on every query, and server-only transcripts.",
      },
      {
        title: "Passwords in a stolen database",
        problem: "Plain bcrypt hashes can be cracked offline by anyone who copies the database, and bcrypt ignores input past 72 bytes.",
        fix: "HMAC-SHA256 with a server-held pepper before bcrypt, versioned hashes, and old hashes upgraded silently at the next login.",
      },
      {
        title: "Login and OTP abuse",
        problem: "Login and code-send endpoints were open to bots and brute force, and limits applied inside the app arrive after the backend has already done the work.",
        fix: "A Cloudflare Worker in front of FastAPI with per-IP limits at the edge and Turnstile on sign-up; Postgres token buckets in the app, with a lockout after repeated OTP failures.",
      },
      {
        title: "How many students at once?",
        problem: "A load test of the exam found a ceiling of about 16–20 requests a second, roughly 100 concurrent students, set by a 12-connection database pool.",
        fix: "A staged scaling plan, step by step, toward tens of thousands of students.",
      },
    ],
    flow: {
      title: "The student journey",
      steps: [
        {
          label: "College onboarding",
          detail: "A college joins the platform after verification and review.",
          parts: ["AISHE register check", "GSTIN verification", "Principal review", "Sales review", "MoU e-signing on Xodo Sign"],
        },
        {
          label: "Invitations",
          detail: "Students are invited with their consent.",
          parts: ["Consent-based student invitations"],
        },
        {
          label: "Proctored exam",
          detail: "A locked exam with several integrity layers.",
          parts: ["Locked desktop exam app", "Voice gate", "Identity gate", "Per-microphone noise thresholds", "AI-tool guards", "Proctoring signals", "Power-cut recovery"],
        },
        {
          label: "AI interview",
          detail: "Answers on camera, scored from audio, text and camera.",
          parts: ["30-second video uploads to S3", "Audio, text and camera scoring"],
        },
        {
          label: "Certificate",
          detail: "Results, certificates and reports.",
          parts: ["Rule-based certification", "Role-based skill scoring", "Signed partner result webhook with retries", "Reports in PDF, Excel and Power BI", "SSO to SahiCareer"],
        },
      ],
    },
    quote: "In production it examined 4,528 students across 4 colleges and scored 4,340 interview answers.",
    demos: ["jree-scorer", "jree-riya-eval", "jree-noise", "jree-power-cut"],
    sections: [
      {
        heading: "In production",
        body: [
          "Between August and December 2026 JREE served 4 colleges, examined 4,528 students and scored 4,340 answers across 215 AI interviews.",
        ],
      },
      {
        heading: "Exam integrity",
        body: [
          "Rule-based certification, proctoring signals, per-microphone noise thresholds, voice and identity gates, AI-tool guards and a locked desktop exam application.",
        ],
      },
      {
        heading: "Reliability in production",
        body: [
          "Power-cut exam recovery and 30-second interview video uploads to S3. A signed partner result webhook with retries, Razorpay with UPI reconciliation, and SSO to SahiCareer.",
        ],
      },
      {
        heading: "Security and scale",
        body: [
          "Cloudflare Worker at the edge: per-IP limits on logins and code sends, Turnstile bot checks on sign-up, and a real client IP the backend trusts only when the Worker proves it sent it. Inside the app, Postgres token buckets with an OTP lockout.",
          "Passwords are peppered with HMAC-SHA256 before bcrypt, so a stolen database alone can't be cracked offline. Confirmed findings from a 72-finding audit (0 critical, 3 high) are fixed, and a load test set the scaling plan.",
        ],
      },
      {
        heading: "Riya, the help chatbot",
        body: [
          "Riya answers from JREE's help content and the student's own result.",
          "On an 82-question labelled eval drawn from 10,900 real user questions, hybrid BM25 + MiniLM search raised Recall@5 from 91.5% to 96.3% and MRR@10 from 0.75 to 0.85, and cut the prompt context by 95%.",
        ],
      },
      {
        heading: "In-house interview engine",
        body: [
          "Production interviews are scored by the Gemini API. I proposed our own engine that scores Context, Clarity and Confidence from the transcript and the audio, runs on JREE's servers and sends no student data out. Over its development, designed-check passes rose from 24/85 to 75/85.",
          "In the November 2026 benchmark it put 100% of 109 answer pairs in the right order (Gemini 97%), passed 10 of 10 voice tests (Gemini 7), scored in under 0.5 s instead of about 18 s, and gave the same score on every re-run.",
        ],
      },
      {
        heading: "How I worked",
        body: [
          "Claude Code was the default workflow for shipping features. I kept the project's agent rules and reported agent failures to the team, such as a misplaced code hunk that testing commits in isolation caught.",
        ],
      },
      {
        heading: "What's next",
        body: ["Practical skills tests (breadboard, code sandbox), English LSRW scoring and a rough-work pad."],
      },
    ],
  },
  {
    slug: "meridian",
    title: "Meridian",
    tagline: "An AI workspace of autonomous agents for planning and executing projects.",
    year: "2026",
    kind: "Personal",
    stack: ["Kotlin", "LangGraph", "AI Agents", "Qdrant", "Redis", "PostgreSQL"],
    description: [
      "AI workspace of autonomous LLM agents for project planning, workflow orchestration and task execution.",
      "Five-layer kernel and memory architecture (Qdrant, Redis, PostgreSQL) for persistent context, with modular multi-agent reasoning pipelines.",
    ],
  },
  {
    slug: "veritas",
    title: "VERITAS",
    tagline: "Compliance-first AI middleware and SDK for banking assistants.",
    year: "2026",
    kind: "Personal",
    stack: ["Python", "Flutter SDK", "ChromaDB", "RAG", "Docker", "Cosmos DB"],
    description: [
      "Compliance-first AI middleware and SDK for banking assistants with RAG, PII redaction and AI governance.",
      "Deterministic verification pipelines combining business-rule validation, regulatory compliance, evaluation metrics and trusted retrieval to reduce hallucinations.",
      "Containerized with Docker on an Azure Cosmos DB backend.",
    ],
    links: [{ label: "GitHub", href: "https://github.com/SohamWalam11/SBI_Hack" }],
  },
  {
    slug: "ros2-agentic-robot",
    title: "ROS2 Agentic Autonomous Robot",
    tagline: "Natural-language tasks turned into closed-loop robot navigation.",
    year: "2026",
    kind: "Personal",
    stack: ["Python", "ROS2", "Gazebo", "CrewAI", "AutoGen", "RL"],
    description: [
      "Multi-agent robotics framework with Planner, Executor, Verifier and Reporter agents for autonomous task execution.",
      "Links natural-language task planning to ROS2 Nav2, LIDAR, camera and Gazebo for closed-loop navigation.",
    ],
    flow: {
      title: "Agent loop",
      steps: [
        { label: "Planner", detail: "Turns a natural-language task into a plan" },
        { label: "Executor", detail: "Drives the robot through ROS2 Nav2" },
        { label: "Verifier", detail: "Checks progress with LIDAR and camera" },
        { label: "Reporter", detail: "Reports the outcome" },
      ],
    },
  },
];

export const openSource = [
  {
    title: "Roboflow Supervision",
    year: "2025",
    note: "Merged · Hacktoberfest 2025",
    description:
      "Added HEX↔RGBA color conversion utilities, validation APIs, docs and unit tests to Roboflow's computer vision library.",
    href: "https://github.com/roboflow/supervision/pull/1988",
  },
  {
    title: "Mamba2 in Hugging Face Transformers",
    year: "2025",
    note: "PR closed, not merged",
    description: "Proposed replacing intermediate tensor broadcasts with einsum to cut Mamba2 inference memory.",
    href: "https://github.com/huggingface/transformers/pull/41561",
  },
];

/** GitHub repos shown on Overview; live stats are fetched from the GitHub API. */
export const showcaseRepos = ["RosFix", "HostBound", "OpenSwarm", "SBI_Hack", "Tech-A-thon-26", "ByteVerse", "Excavate-25"];

// `proof` links the code or post behind each award. `story` (optional) is one line on what the team built;
// it shows on the back of the award card, in place of the repo's GitHub description.
// category: "win" counts toward the resume's "Hackathon Winner (5×)"; "ideathon" and "recognition" do not.
// image: file name (without extension) in public/certs/, shown with a "Certificate" button.
export type Award = { title: string; org: string; category: "win" | "ideathon" | "recognition"; proof?: string; story?: string; image?: string };

export const awards: Award[] = [
  {
    title: "Winner — Excavate Composit",
    org: "IIT Kharagpur", category: "win",
    image: "award-excavate-composit",
    proof: "https://github.com/SohamWalam11/Excavate-25",
    story: "Excavation prediction models: regression at R² 0.798, a Random Forest classifier at 90%, and a neural network that lifted accuracy to 92%.",
  },
  { title: "Winner — Xtract 3.0", org: "DJ Sanghvi College of Engineering", category: "win" },
  {
    title: "Winner — ByteVerse 7.0",
    org: "NIT Patna", category: "win",
    image: "award-byteverse",
    proof: "https://github.com/SohamWalam11/ByteVerse",
    story: "A public legal-query chatbot and website built in 24 hours on Llama 4 Scout, with a Streamlit front end.",
  },
  {
    title: "Winner — Tech-A-thon 2026",
    org: "Thadomal Shahani College of Engineering", category: "win",
    proof: "https://github.com/SohamWalam11/Tech-A-thon-26",
    story: "A digital-twin safety platform: a FastAPI service checks camera frames for safety violations, stores evidence in Supabase and anchors a SHA-256 hash of each violation on Polygon.",
  },
  {
    title: "HackerRank Orchestrate — Rank 16 Globally",
    org: "HackerRank · May 2026", category: "win",
    story: "A global 24-hour AI-agent hackathon: built an agent for orchestration and autonomous execution, then defended its design in an AI-judge interview.",
  },
  {
    title: "Hacktoberfest 2025 — Supercontributor (Golden Badge)",
    org: "Hacktoberfest · Oct 2025", category: "recognition",
    proof: "https://github.com/roboflow/supervision/pull/1988",
    story: "Contributions to Roboflow Supervision and Hugging Face Transformers: three issues resolved and two features implemented.",
  },
  {
    title: "Second Runner-Up — 48-hour hardware hackathon",
    org: "With college teammates", category: "recognition",
    story: "A PPE detection and smart attendance system: flags missing safety gear in real time and tracks attendance with face recognition.",
  },
  {
    title: "Participant — HackForge 2025 (sustainability hackathon)",
    org: "MPSTME, Mumbai · team Breachers",
    category: "recognition",
    image: "award-hackforge",
  },
  { title: "Selected contributor — Winter of Code Social (WOCS)", org: "Open-source program", category: "recognition" },
  { title: "Ideathon Finalist — Tryst'25", org: "IIT Delhi", category: "ideathon", image: "award-tryst-iit-delhi" },
  { title: "Ideathon Finalist — FOSS'25", org: "NMIMS Mumbai", category: "ideathon" },
];

// `image` = file name (without extension) in public/certs/. The image shows only if that file exists
// as .jpg, .png or .webp, so a missing image never renders as a broken link.
// `logo` (optional) = path under public/ shown in place of the default badge icon.
export type Certification = { title: string; org: string; date: string; image?: string; logo?: string };

export const certifications: Certification[] = [
  { title: "HackerRank Orchestrate — 16th Place", org: "HackerRank", date: "May 2026", image: "cert-hackerrank-orchestrate" },
  { title: "Supercontributor", org: "Hugging Face", date: "", image: "cert-huggingface-supercontributor", logo: "/logos/huggingface.svg" },
  { title: "Introduction to Data Science", org: "Simplilearn SkillUp", date: "Jul 2025", image: "cert-simplilearn-intro-data-science" },
  { title: "CS205: Building with Artificial Intelligence", org: "Saylor Academy", date: "Jul 2025", image: "cert-saylor-building-with-ai" },
  { title: "Generative AI with Diffusion Models", org: "AWS Training & Certification", date: "Jul 2025", image: "cert-aws-genai-diffusion" },
  { title: "Developing Machine Learning Solutions", org: "AWS Training & Certification", date: "Jul 2025", image: "cert-aws-developing-ml-solutions" },
  { title: "Optimizing Foundation Models", org: "AWS Training & Certification", date: "Jul 2025", image: "cert-aws-optimizing-foundation-models" },
  { title: "Data Engineering on AWS — Foundations", org: "AWS Training & Certification", date: "Jul 2025", image: "cert-aws-data-engineering" },
  { title: "SQL (Intermediate)", org: "HackerRank", date: "Jul 2025", image: "cert-hackerrank-sql-intermediate" },
  { title: "Python (Basic)", org: "HackerRank", date: "Jul 2025", image: "cert-hackerrank-python-basic" },
  { title: "Data Science & Analytics", org: "HP LIFE", date: "Jun 2025", image: "cert-data-science-analytics-hp" },
  { title: "AWS Academy Cloud Foundations", org: "AWS Academy", date: "Apr 2025", image: "cert-aws-cloudfoundations" },
  { title: "PyTorch Bootcamp", org: "OpenCV University", date: "Apr 2025", image: "cert-pytorch" },
  { title: "Generative AI — Google Cloud Skills Boost", org: "Google", date: "Apr 2025", image: "cert-generative-ai" },
  { title: "Model Training in MLflow", org: "Microsoft Azure", date: "Apr 2025" },
  { title: "Automated Machine Learning", org: "Microsoft Azure", date: "Apr 2025" },
  { title: "Solutions Architecture Job Simulation", org: "AWS APAC · Forage", date: "Mar 2025", image: "cert-aws-solution-architecture" },
  { title: "Data Science Job Simulation", org: "BCG X · Forage", date: "Mar 2025", image: "cert-bcgx-data-science" },
  { title: "Data Analytics Job Simulation", org: "Deloitte · Forage", date: "Mar 2025", image: "cert-deloitte-data-analytics" },
  { title: "TensorFlow-Keras Bootcamp", org: "OpenCV University", date: "Mar 2025", image: "cert-tensorflow-keras" },
  { title: "IIT Delhi Ideathon", org: "TRYST, IIT Delhi", date: "Mar 2025", image: "cert-iit-delhi-ideathon" },
  { title: "Power BI", org: "Microsoft Azure", date: "Mar 2025", logo: "/logos/powerbi.png" },
  { title: "Python 101: Code Your First Project (webinar)", org: "PreGrad", date: "Mar 2025", image: "cert-pregrad-python-101" },
  { title: "Understanding Gen AI (webinar)", org: "PreGrad", date: "Mar 2025", image: "cert-pregrad-genai-webinar" },
  { title: "Machine Learning Bootcamp", org: "S4DS", date: "Aug 2024", image: "cert-s4ds-ml-bootcamp" },
  { title: "Python and AI Bootcamp", org: "DevTown", date: "Oct 2023", image: "cert-devtown-python-ai" },
  { title: "ArcGIS Pro Customization with Python & ArcPy", org: "Yo4GIS", date: "", image: "cert-arcgis" },
  { title: "Describe Cloud Computing", org: "", date: "" },
  { title: "Describe Cloud Service Types", org: "", date: "" },
];

export const educationList = [
  {
    school: "Dwarkadas J. Sanghvi College of Engineering",
    degree: "B.Tech in Computer Science and Engineering — Data Science",
    period: "Aug 2023 – Jun 2027",
    location: "Mumbai, India",
  },
];

// Real quotes only, with the person's permission. The Testimonials section stays hidden while this is empty.
export const testimonials: { quote: string; name: string; role: string; href?: string }[] = [];

// Role lenses for the recruiter view: /recruiter?role=<id> reorders the page for one kind of role.
// Every proof line must be a fact stated elsewhere on the site, linking to where it is shown.
// `projects` lists slugs in the order to show; `stack` lists techStack groups to show first.
export type RoleId = "ai" | "rust" | "fullstack";
export type RoleLens = {
  id: RoleId;
  label: string;
  headline: string;
  pitch: string;
  proof: { text: string; href: string }[];
  projects: string[];
  stack: string[];
  /** The live demo that best shows this kind of work (home "Try it" tabs and the recruiter view). */
  demo: DemoId;
};

export const roleLenses: RoleLens[] = [
  {
    id: "ai",
    label: "AI Engineer",
    headline: "AI engineer: RAG, evals and agents in production",
    pitch: "Soham builds grounded LLM systems and measures them: retrieval quality, latency and failure cases, not just demos.",
    proof: [
      { text: "Production RAG on AWS over 3,581 SEBI regulatory documents, with vector + graph retrieval and cited answers", href: "/experience#experience" },
      { text: "Riya help chatbot: Recall@5 from 91.5% to 96.3% on an 82-question labelled eval", href: "/projects/jree" },
      { text: "In-house interview engine: under 0.5 s per answer against Gemini's ~18 s, ranking 100% vs 97%", href: "/projects/jree" },
    ],
    projects: ["jree", "veritas", "meridian", "ros2-agentic-robot", "rosfix"],
    stack: ["GenAI & Agents", "Machine Learning", "Languages"],
    demo: "jree-riya-eval",
  },
  {
    id: "rust",
    label: "Rust & Robotics",
    headline: "Rust and ROS 2 tooling engineer",
    pitch: "Soham maintains ROSFix, a Rust static-analysis and auto-fix CLI for ROS 2, published on crates.io, PyPI and Docker.",
    proof: [
      { text: "ROSFix: 139 rules in 23 agents, 18.68 ms per file across 38,917 files", href: "/projects/rosfix" },
      { text: "161/161 injected faults detected; real bugs found in webots_ros2, flexbe and py_trees_ros", href: "/projects/rosfix" },
      { text: "A 1.3 KB learned fix ranker compiled into the binary: 69.5% accuracy vs 54.1% lexical", href: "/writing/fix-ranker-in-a-rust-binary" },
    ],
    projects: ["rosfix", "ros2-agentic-robot", "jree"],
    stack: ["Languages", "Robotics & DevOps"],
    demo: "rosfix-ranker",
  },
  {
    id: "fullstack",
    label: "Full Stack",
    headline: "Full-stack engineer who ships to production",
    pitch: "Soham built core parts of JREE, a live job-readiness platform, end to end with FastAPI, Next.js, PostgreSQL and AWS.",
    proof: [
      { text: "JREE in production: 4 colleges, 4,528 students examined, 215 AI interviews", href: "/projects/jree" },
      { text: "Razorpay with UPI reconciliation, a signed partner result webhook with retries, SSO to SahiCareer", href: "/projects/jree" },
      { text: "Power-cut exam recovery and 30-second interview video uploads to S3", href: "/projects/jree" },
    ],
    projects: ["jree", "veritas", "rosfix"],
    stack: ["Web, Backend & Tools", "Languages", "Data & BI"],
    demo: "jree-power-cut",
  },
];

export function getRoleLens(id: unknown): RoleLens | undefined {
  return roleLenses.find((l) => l.id === id);
}
