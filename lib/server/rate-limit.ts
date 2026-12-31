import { RequestError } from "./parse-options.ts";

const WINDOW_MS = 60_000;
const hits = new Map<string, number[]>();

export class RateLimitError extends RequestError {
  retryAfter: number;
  constructor(retryAfter: number) {
    super(`Too many images at once. Try again in ${retryAfter} seconds.`, 429);
    this.retryAfter = retryAfter;
  }
}

export function clientKey(headers: Headers): string {
  return (
    headers.get("x-real-ip") ?? headers.get("x-forwarded-for")?.split(",")[0].trim() ?? "unknown"
  );
}

/**
 * Sliding one-minute window, held in memory. Each server instance counts on its
 * own, so on Vercel this slows abuse down but is not a global cap.
 */
export function enforceRateLimit(key: string, limit = readLimit(), now = Date.now()) {
  if (hits.size > 5000) {
    for (const [k, times] of hits) if (times[times.length - 1] <= now - WINDOW_MS) hits.delete(k);
  }
  const recent = (hits.get(key) ?? []).filter((t) => t > now - WINDOW_MS);
  if (recent.length >= limit) {
    hits.set(key, recent);
    throw new RateLimitError(Math.max(1, Math.ceil((recent[0] + WINDOW_MS - now) / 1000)));
  }
  recent.push(now);
  hits.set(key, recent);
}

function readLimit(): number {
  const n = Number(process.env.RATE_LIMIT_PER_MINUTE);
  return Number.isInteger(n) && n > 0 ? n : 120;
}
