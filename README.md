# Soham Walam — Portfolio

Personal portfolio of Soham Walam: Full Stack AI Engineer working on production AI systems, agentic AI and Rust tooling for ROS 2.

Built with Next.js 16, React 19, Tailwind CSS v4 and TypeScript.

## Features

- **Profile, experience, projects, awards and writing**, all driven by one data file: [`src/data/profile.ts`](src/data/profile.ts).
- **Project pages** with step-through architecture diagrams and live stats (crates.io, PyPI, Hugging Face, GitHub).
- **ROSFix demos**: a playground, launch-graph explorer and fix-ranker quiz that replay real `rosfix` output recorded on the sample workspaces in [`rosfix-sample/`](rosfix-sample/).
- **"Ask about me" RAG chat**: hybrid retrieval (Gemini embeddings + BM25) over the site's data, with cited answers.
- **Interactive extras**: path-planning cover (A*, Dijkstra, BFS, RRT), career timeline, skills heatmap, command menu (Ctrl+K), terminal (`` ` ``), keyboard shortcuts (`?`), recruiter view (`/recruiter`) and a hidden game.
- **Private feedback form** that emails visitors' messages through Gmail.

## Run locally

```bash
npm install
cp .env.example .env.local   # then fill in the values you use
npm run dev                  # http://localhost:3000
```

| Variable | Used for |
|---|---|
| `GEMINI_API_KEY` | "Ask about me" answers and `npm run rag:index` |
| `GMAIL_USER`, `GMAIL_APP_PASSWORD` | Feedback form (Google App Password, not your Gmail password) |
| `NEXT_PUBLIC_SITE_URL` | Absolute links in social preview images (optional on Vercel) |

Features whose variables are missing stay hidden.

## Updating content

1. Edit [`src/data/profile.ts`](src/data/profile.ts) (and [`src/data/knowledge.ts`](src/data/knowledge.ts) for chatbot-only facts).
2. Run `npm run rag:index` so the chatbot learns the changes.
3. Replace `public/resume.pdf` when the resume changes.

## Deploy

Deployed on Vercel. Framework preset: **Next.js**. Add the environment variables above in the Vercel project settings.
