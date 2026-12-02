// Extra facts for the "Ask about me" RAG that are not shown elsewhere on the site.
// Sources: Soham's resume and LinkedIn profile (Dec 2026). Keep every line factual: the chatbot
// answers only from what is written here and in profile.ts. Run `npm run rag:index` after editing.

export type KnowledgeEntry = { id: string; title: string; text: string; href: string; source: string };

export const knowledge: KnowledgeEntry[] = [
  {
    id: "kb-summary",
    title: "Summary",
    source: "LinkedIn",
    href: "/#about",
    text:
      "Soham Walam is a Data Science and AI engineer from the Mumbai Metropolitan Region who enjoys solving real-world problems with intelligent, data-driven systems. " +
      "He combines machine learning, web development and automation. He is driven by how AI can transform industries through automation, optimization and data-centric insight, and is open to internships and collaboration in AI, machine learning and data science.",
  },
  {
    id: "kb-contact",
    title: "Contact and profiles",
    source: "Resume",
    href: "/#about",
    text:
      "Email: soham.walam2005@gmail.com. GitHub: github.com/SohamWalam11. LinkedIn: linkedin.com/in/soham-walam-b82446296. " +
      "PyPI and Hugging Face username: SohamW11. crates.io: SohamWalam11. The resume can be downloaded from the site as a PDF.",
  },
  {
    id: "kb-languages",
    title: "Programming languages",
    source: "Resume and LinkedIn",
    href: "/#stack",
    text: "Languages: Python, Rust, TypeScript, JavaScript, SQL and Kotlin, plus Java and C from coursework.",
  },
  {
    id: "kb-top-skills",
    title: "Top skills on LinkedIn",
    source: "LinkedIn",
    href: "/#stack",
    text: "LinkedIn lists his top skills as Data Intelligence, AI Agents and Vector Databases. Tools he uses include Git, VS Code, Jupyter, Google Colab, Streamlit, OpenCV and SQLAlchemy.",
  },
  {
    id: "kb-covid-dashboard",
    title: "Earlier project: COVID-19 Prediction Dashboard",
    source: "LinkedIn",
    href: "/projects",
    text: "A global COVID-19 forecasting model with 92% accuracy and real-time visualization, built with Flask and Dash.",
  },
  {
    id: "kb-band-gap",
    title: "Earlier project: Band Gap Prediction and Analysis",
    source: "LinkedIn",
    href: "/projects",
    text: "Band gap prediction with deep learning at 94.2% accuracy, with 3D visualization and heatmaps.",
  },
  {
    id: "kb-justicepal",
    title: "Earlier project: JusticePal legal chatbot",
    source: "LinkedIn",
    href: "/projects",
    text: "JusticePal is a Transformer-based legal chatbot built on BlenderBot-400M and deployed with Gradio.",
  },
  {
    id: "kb-old-portfolio",
    title: "Earlier project: first portfolio",
    source: "LinkedIn",
    href: "/projects",
    text: "His first personal portfolio was a responsive site built with React and Tailwind CSS and deployed on Vercel.",
  },
  {
    id: "kb-bcg",
    title: "BCG X Data Science job simulation",
    source: "LinkedIn",
    href: "/awards#certifications",
    text:
      "In the BCG X data science job simulation (Feb–Mar 2025) he ran a customer churn analysis with Python, Pandas and NumPy, engineered and tuned a random forest model that predicted churn with 85% accuracy, and wrote an executive summary for an Associate Director.",
  },
  {
    id: "kb-aws-sim",
    title: "AWS APAC Solutions Architecture job simulation",
    source: "LinkedIn",
    href: "/awards#certifications",
    text:
      "In AWS APAC's Solutions Architecture simulation on Forage (Feb–Mar 2025) he designed a simple, scalable hosting architecture on Elastic Beanstalk for a fast-growing client with slow response times, and explained the design and its cost model in plain language.",
  },
  {
    id: "kb-deloitte",
    title: "Deloitte Data Analytics job simulation",
    source: "LinkedIn",
    href: "/awards#certifications",
    text: "In Deloitte's virtual data analytics program (Dec 2024 – Feb 2025) he used Tableau to build an interactive dashboard.",
  },
  {
    id: "kb-bootcamps",
    title: "Bootcamps",
    source: "LinkedIn",
    href: "/awards#certifications",
    text: "Bootcamps completed: TensorFlow + Keras (OpenCV), PyTorch (OpenCV) and a Machine Learning bootcamp by S4DS.",
  },
  {
    id: "kb-linkedin-headline",
    title: "LinkedIn headline and pronouns",
    source: "LinkedIn",
    href: "/#about",
    text: "Soham uses he/him pronouns. His LinkedIn headline reads: 4x Ideathon Winner, 6x Hackathon Winner, active open-source contributor, AI Intern at EduBridge Learning, B.Tech (CSE-DS) at Dwarkadas J. Sanghvi College of Engineering. His resume lists 5 hackathon wins by name.",
  },
  {
    id: "kb-edubridge-join",
    title: "Joining EduBridge Learning",
    source: "LinkedIn",
    href: "/experience#experience",
    text: "Soham joined EduBridge Learning as a Full Stack AI Intern to learn how products behave in production: databases, system design, logs, error handling, debugging, performance and deployments, and how a product goes from working to reliable and scalable.",
  },
  {
    id: "kb-openswarm",
    title: "OpenSwarm hackathon, Bengaluru",
    source: "LinkedIn",
    href: "/awards#awards",
    text: "In July 2026 Soham took part in the OpenSwarm hackathon in Bengaluru (Polaris School of Technology) with teammate Koyna Karmakar, in the AI-Powered Smart Assistants and Task Automation track.",
  },
  {
    id: "kb-rust-journey",
    title: "Learning Rust",
    source: "LinkedIn",
    href: "/projects/rosfix",
    text: "Soham started learning Rust in January 2025. Building ROSFix taught him compiler design, parser engineering, AST-based static analysis, concurrent systems and robotics software architecture.",
  },
  {
    id: "kb-inlighnx-name",
    title: "InLighnX company name",
    source: "LinkedIn",
    href: "/experience#experience",
    text: "InLighnX Tech Global is listed on LinkedIn as InLighnX Global Pvt Ltd (InLighn Tech). The AI & ML internship there ran July to August 2025, remotely from Mumbai.",
  },
];
