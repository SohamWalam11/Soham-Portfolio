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
          "Proposed an in-house interview scorer fusing audio, text and camera signals: designed-check passes rose from 24/85 to 75/85, it matched Gemini on ranking (99% vs 97%) at 0.24 s vs 17.6 s per answer, and caught 10/11 voice-delivery issues vs Gemini's 7/11.",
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
export type DemoId = "rosfix-compare" | "rosfix-playground" | "rosfix-graph" | "rosfix-ranker" | "jree-noise" | "jree-power-cut" | "jree-scorer" | "jree-riya-eval";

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
  /** Headline numbers on the project page. */
  highlights?: { value: string; label: string }[];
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
      "Rust static-analysis and auto-remediation CLI for ROS2 (crates.io, PyPI, Docker) with 128 rules in 21 agents: QoS drift, deadlocks, real-time allocation, lifecycle, launch-graph and security issues. 580+ downloads.",
      "Parallel scanning, verified auto-fixes, SARIF CI reports, a GitHub Action and an LSP server. Benchmarked on 38,917 files across 12 ROS2 repos at 18.68 ms/file, catching 161/161 injected faults.",
      "Ships a 1.3 KB learned fix ranker compiled into the binary (69.5% vs 54.1% lexical accuracy, 4× fewer wrong picks). A field study of 826 ROS2 Jazzy repos found real bugs in webots_ros2, flexbe and py_trees_ros.",
    ],
    featured: { value: "161/161", label: "injected faults detected" },
    highlights: [
      { value: "128", label: "rules in 21 agents" },
      { value: "18.68 ms", label: "per file, 38,917 files" },
      { value: "161/161", label: "injected faults detected" },
      { value: "826", label: "ROS2 Jazzy repos studied" },
    ],
    flow: {
      title: "How it works",
      steps: [
        { label: "Scan", detail: "Parallel file scanning with Rayon" },
        { label: "Detect", detail: "128 rules in 21 agents: QoS, deadlocks, real-time, lifecycle, launch graph, security" },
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
      { label: "GitHub", href: "https://github.com/SohamWalam11/ros2-safety-lint" },
      { label: "crates.io", href: "https://crates.io/crates/rosfix" },
      { label: "PyPI", href: "https://pypi.org/project/rosfix/" },
      { label: "Hugging Face", href: "https://huggingface.co/SohamW11/rosfix-assist" },
    ],
    install: [
      { label: "PyPI", command: "pip install rosfix" },
      { label: "crates.io", command: "cargo install rosfix" },
      { label: "Docker", command: 'docker run --rm -v "$PWD:/ws" ghcr.io/sohamwalam11/rosfix:jazzy-lite /ws' },
      { label: "GitHub Action", command: "uses: SohamWalam11/ros2-safety-lint@v0.2.6" },
    ],
    usage: [
      { command: "rosfix", comment: "analyse the workspace in the current directory" },
      { command: "rosfix fix", comment: "preview verified automatic fixes as a diff" },
      { command: "rosfix check --format sarif -o rosfix.sarif", comment: "for GitHub code scanning" },
      { command: "rosfix graph --format mermaid", comment: "resolved launch graph" },
      { command: "rosfix why amcl -p laser_max_range", comment: "where a parameter comes from, and which value wins" },
    ],
    quote: "161 of 161 injected faults detected, across 38,917 files at 18.68 ms per file.",
    demos: ["rosfix-playground", "rosfix-compare", "rosfix-graph", "rosfix-ranker"],
    packages: {
      crate: "rosfix",
      pypi: "rosfix",
      hfModel: "SohamW11/rosfix-assist",
      hfNote: "Learned fix ranker: 69.5% accuracy vs 54.1% lexical, 4× fewer wrong picks.",
    },
  },
  {
    slug: "jree",
    title: "JREE",
    tagline: "A live job-readiness platform: onboarding, proctored exams, AI interviews and certificates.",
    year: "2026",
    kind: "Work · EduBridge Learning",
    stack: ["FastAPI", "Next.js", "PostgreSQL", "AWS S3", "RAG", "Razorpay", "Power BI"],
    description: [
      "Built core parts of JREE through its production release: college onboarding, proctored exam, AI interview, certificates and portals.",
      "In production (Aug–Dec 2026) it served 4 colleges, examined 4,528 students and scored 4,340 answers across 215 AI interviews.",
      "Question import pipeline mapping 35.9k+ questions to the exam blueprint, with role-based skill scoring and college reports in PDF, Excel and Power BI.",
    ],
    featured: { value: "35.9k+", label: "questions mapped to the exam blueprint" },
    highlights: [
      { value: "4,528", label: "students examined" },
      { value: "215", label: "AI interviews, 4,340 answers scored" },
      { value: "35.9k+", label: "questions mapped" },
      { value: "96.3%", label: "Riya Recall@5 (from 91.5%)" },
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
        heading: "Riya, the help chatbot",
        body: [
          "Riya answers from JREE's help content and the student's own result.",
          "On an 82-question labelled eval drawn from 10,900 real user questions, hybrid BM25 + MiniLM search raised Recall@5 from 91.5% to 96.3% and MRR@10 from 0.75 to 0.85, and cut the prompt context by 95%.",
        ],
      },
      {
        heading: "In-house interview scorer",
        body: [
          "I proposed a scorer that fuses audio, text and camera signals. Over its development, designed-check passes rose from 24/85 to 75/85.",
          "Against Gemini it matched on ranking (99% vs 97%), ran at 0.24 s instead of 17.6 s per answer, and caught 10 of 11 voice-delivery issues where Gemini caught 7.",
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
export const showcaseRepos = ["ros2-safety-lint", "OpenSwarm", "SBI_Hack", "Tech-A-thon-26", "ByteVerse", "Excavate-25"];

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
