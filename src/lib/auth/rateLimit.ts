import "server-only";
import { headers } from "next/headers";
import { db } from "@/lib/db";

/**
 * Sliding-window limiter shared by every server instance (stored in
 * PostgreSQL). Returns false when the caller is over the limit.
 */
export async function rateLimit(bucket: string, key: string, limit = 5, windowMs = 15 * 60 * 1000) {
  const h = await headers();
  const ip = h.get("x-real-ip") ?? h.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "local";
  const k = `${bucket}:${ip}:${key.toLowerCase()}`;
  const since = new Date(Date.now() - windowMs);
  const recent = await db.authAttempt.count({ where: { key: k, at: { gt: since } } });
  if (recent >= limit) return false;
  await db.authAttempt.create({ data: { key: k } });
  // Tidy old rows now and then
  if (Math.random() < 0.02) await db.authAttempt.deleteMany({ where: { at: { lt: new Date(Date.now() - 24 * 3600e3) } } });
  return true;
}
