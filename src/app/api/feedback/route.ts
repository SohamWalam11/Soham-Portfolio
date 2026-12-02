import nodemailer from "nodemailer";
import { profile } from "@/data/profile";

// Visitor feedback, emailed to Soham through Gmail (Nodemailer + a Google App Password). Visitors need no account.
// Needs GMAIL_USER and GMAIL_APP_PASSWORD. Optional: FEEDBACK_TO_EMAIL (defaults to GMAIL_USER).
const gmailUser = process.env.GMAIL_USER;
const gmailPass = process.env.GMAIL_APP_PASSWORD?.replace(/\s+/g, ""); // Google shows it in groups of 4
const configured = Boolean(gmailUser && gmailPass);
const transport = configured
  ? nodemailer.createTransport({ service: "gmail", auth: { user: gmailUser, pass: gmailPass } })
  : null;

const KINDS = ["Suggestion", "Feedback", "Bug", "Other"] as const;
const LIMITS = { message: 2000, name: 80, email: 120 };
const RATE_LIMIT = 5; // messages per IP per hour
const WINDOW_MS = 60 * 60 * 1000;

// Per-instance in-memory limiter: enough to stop casual spam on a personal site.
const hits = new Map<string, { count: number; reset: number }>();
function rateLimited(ip: string) {
  const now = Date.now();
  const e = hits.get(ip);
  if (!e || e.reset < now) {
    hits.set(ip, { count: 1, reset: now + WINDOW_MS });
    return false;
  }
  return ++e.count > RATE_LIMIT;
}

type Feedback = { kind: (typeof KINDS)[number]; message: string; name: string; email: string; page: string };

function parse(body: unknown): Feedback | "spam" | null {
  if (!body || typeof body !== "object") return null;
  const b = body as Record<string, unknown>;
  // Honeypot: a field hidden from people. Bots that fill every field are dropped silently.
  if (typeof b.website === "string" && b.website.trim()) return "spam";
  const str = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");
  const kind = KINDS.find((k) => k === b.kind) ?? "Other";
  const message = str(b.message, LIMITS.message);
  const name = str(b.name, LIMITS.name);
  const email = str(b.email, LIMITS.email);
  const page = str(b.page, 200);
  if (message.length < 5) return null;
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return null;
  return { kind, message, name, email, page };
}

export async function GET() {
  return Response.json({ enabled: configured });
}

export async function POST(req: Request) {
  if (!transport) return Response.json({ error: "Feedback isn't set up yet." }, { status: 503 });

  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  if (rateLimited(ip)) return Response.json({ error: "Too many messages. Please try again later." }, { status: 429 });

  let fb: Feedback | "spam" | null = null;
  try {
    fb = parse(await req.json());
  } catch {
    fb = null;
  }
  if (fb === "spam") return Response.json({ ok: true }); // look successful to the bot
  if (!fb) return Response.json({ error: "Please write at least a few words, and check the email address." }, { status: 400 });

  // Plain-text email only, so nothing a visitor types is rendered as HTML.
  const text = [
    `${fb.kind} from ${fb.name || "an anonymous visitor"}${fb.email ? ` <${fb.email}>` : ""}`,
    fb.page ? `Page: ${fb.page}` : "",
    "",
    fb.message,
  ]
    .filter((l, i) => l || i === 2)
    .join("\n");

  try {
    await transport.sendMail({
      from: `Portfolio feedback <${gmailUser}>`, // Gmail only sends as the signed-in account
      to: process.env.FEEDBACK_TO_EMAIL || gmailUser || profile.email,
      subject: `[Portfolio] ${fb.kind}: ${fb.message.slice(0, 60).replace(/\s+/g, " ")}${fb.message.length > 60 ? "…" : ""}`,
      text,
      ...(fb.email ? { replyTo: fb.email } : {}),
    });
  } catch (e) {
    console.error("Feedback email failed:", e instanceof Error ? e.message.slice(0, 300) : e);
    return Response.json({ error: "Couldn't send right now. Please try again in a minute." }, { status: 502 });
  }
  return Response.json({ ok: true });
}
