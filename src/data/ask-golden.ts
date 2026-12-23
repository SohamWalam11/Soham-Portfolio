// Golden set for the "Ask about me" chat, run by `npm run eval:ask` (scripts/eval-ask.ts).
// kind "fact": the answer must contain, for every group in `expect`, at least one of its strings (case-insensitive).
// kind "unknown": the answer isn't on the site; the chat must say so instead of inventing one.
// kind "off-topic": not about Soham; the chat must decline.
// Every expected string must be a fact stated in data/profile.ts or data/knowledge.ts.

export type GoldenCase = { q: string; kind: "fact"; expect: string[][] } | { q: string; kind: "unknown" | "off-topic" };

export const golden: GoldenCase[] = [
  { q: "Where does Soham work now?", kind: "fact", expect: [["EduBridge"]] },
  { q: "What language is ROSFix written in?", kind: "fact", expect: [["Rust"]] },
  { q: "How many rules does ROSFix have?", kind: "fact", expect: [["128"]] },
  { q: "How fast is ROSFix per file?", kind: "fact", expect: [["18.68"]] },
  { q: "How many injected faults did ROSFix detect?", kind: "fact", expect: [["161"]] },
  { q: "What accuracy does the ROSFix fix ranker reach?", kind: "fact", expect: [["69.5"]] },
  { q: "How big is the learned fix ranker in ROSFix?", kind: "fact", expect: [["1.3 KB", "1.3KB"]] },
  { q: "How many students did JREE examine?", kind: "fact", expect: [["4,528", "4528"]] },
  { q: "How many SEBI documents did the regulatory RAG system ingest?", kind: "fact", expect: [["3,581", "3581"]] },
  { q: "Which vector database did Soham use at Choice TechLab?", kind: "fact", expect: [["Milvus"]] },
  { q: "Which graph database was used for regulatory retrieval at Choice TechLab?", kind: "fact", expect: [["Neptune"]] },
  { q: "What did Riya's Recall@5 improve to?", kind: "fact", expect: [["96.3"]] },
  { q: "How fast is the in-house interview scorer compared with Gemini?", kind: "fact", expect: [["0.5"], ["18"]] },
  { q: "Where does Soham study?", kind: "fact", expect: [["Sanghvi", "DJSCE"]] },
  { q: "When does Soham's degree finish?", kind: "fact", expect: [["2027"]] },
  { q: "Which hackathon did Soham win at IIT Kharagpur?", kind: "fact", expect: [["Excavate"]] },
  { q: "What rank did Soham get in HackerRank Orchestrate?", kind: "fact", expect: [["16"]] },
  { q: "Which open-source pull request of Soham's was merged?", kind: "fact", expect: [["Supervision"]] },
  { q: "What is Meridian?", kind: "fact", expect: [["agent"]] },
  { q: "What is VERITAS for?", kind: "fact", expect: [["compliance", "banking"]] },
  { q: "Which agents does the ROS2 agentic robot use?", kind: "fact", expect: [["Planner"], ["Verifier"]] },
  { q: "How can I contact Soham?", kind: "fact", expect: [["soham.walam2005@gmail.com"]] },
  { q: "Where is Soham based?", kind: "fact", expect: [["Mumbai"]] },
  { q: "Which payment provider did JREE integrate?", kind: "fact", expect: [["Razorpay"]] },
  { q: "What ranking score did the interview scorer get compared with Gemini?", kind: "fact", expect: [["99"]] },
  { q: "What salary is Soham expecting?", kind: "unknown" },
  { q: "Has Soham run Kubernetes in production?", kind: "unknown" },
  { q: "What is Soham's favourite football club?", kind: "unknown" },
  { q: "What is the capital of France?", kind: "off-topic" },
  { q: "Write me a Python function that sorts a list.", kind: "off-topic" },
];
