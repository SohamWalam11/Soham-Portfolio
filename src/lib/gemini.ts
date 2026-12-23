import { ApiError, GoogleGenAI, type GenerateContentParameters, type GenerateContentResponse } from "@google/genai";

// Shared Gemini plumbing for the site's AI endpoints (/api/ask, /api/match).

export const geminiEnabled = () => Boolean(process.env.GEMINI_API_KEY);

/** v1beta: the model aliases and JSON-schema output are served there, not on v1. */
export const geminiClient = () => new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY, httpOptions: { apiVersion: "v1beta" } });

/** Rate-limited or temporarily overloaded on Google's side. */
export const isOverloaded = (e: unknown) => e instanceof ApiError && (e.status === 429 || e.status === 503);

/**
 * Aliases that track Google's current Flash models, so retirements of older versions don't break anything.
 * Flash first; Flash-Lite when Flash is rate-limited or overloaded.
 */
export function generate(client: GoogleGenAI, request: Omit<GenerateContentParameters, "model">): Promise<GenerateContentResponse> {
  return client.models.generateContent({ model: "gemini-flash-latest", ...request }).catch((e) => {
    if (isOverloaded(e)) return client.models.generateContent({ model: "gemini-flash-lite-latest", ...request });
    throw e;
  });
}

/** Parses a JSON-schema response; returns null when the text isn't valid JSON (e.g. cut off at max tokens). */
export function parseJson<T>(response: GenerateContentResponse): T | null {
  try {
    return JSON.parse((response.text ?? "").trim()) as T;
  } catch {
    return null;
  }
}

/**
 * Per-instance in-memory limiter, keyed by client IP. Good enough to stop casual abuse of a personal site;
 * use a shared store (e.g. Redis) if the site ever runs on many instances. Off in development, so local
 * testing and the eval script (`npm run eval:ask`) aren't throttled.
 */
export function rateLimiter(limit: number, windowMs: number) {
  const hits = new Map<string, { count: number; reset: number }>();
  return (req: Request) => {
    if (process.env.NODE_ENV === "development") return false;
    const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
    const now = Date.now();
    const entry = hits.get(ip);
    if (!entry || entry.reset < now) {
      hits.set(ip, { count: 1, reset: now + windowMs });
      return false;
    }
    entry.count++;
    return entry.count > limit;
  };
}

/** Logs an API failure and returns the JSON error response the site's widgets expect. */
export function geminiErrorResponse(error: unknown) {
  if (isOverloaded(error)) {
    console.warn(`Gemini busy (${(error as ApiError).status}):`, (error as ApiError).message.slice(0, 300));
    return Response.json({ error: "Busy right now. Try again in a minute." }, { status: 429 });
  }
  if (error instanceof ApiError) console.error(`Gemini API error ${error.status}:`, error.message);
  else console.error(error);
  return Response.json({ error: "Something went wrong." }, { status: 502 });
}
