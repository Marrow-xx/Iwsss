import "server-only";
import { headers } from "next/headers";

const hits = new Map<string, number[]>();

/** Simple sliding-window limiter (per server process). Returns false when over the limit. */
export async function rateLimit(bucket: string, key: string, limit = 5, windowMs = 15 * 60 * 1000) {
  const ip = (await headers()).get("x-forwarded-for")?.split(",")[0]?.trim() ?? "local";
  const k = `${bucket}:${ip}:${key.toLowerCase()}`;
  const now = Date.now();
  const recent = (hits.get(k) ?? []).filter((t) => now - t < windowMs);
  if (recent.length >= limit) return false;
  recent.push(now);
  hits.set(k, recent);
  return true;
}
