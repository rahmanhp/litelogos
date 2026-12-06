import "server-only";
import { createHash } from "node:crypto";
import { Redis } from "@upstash/redis";

/**
 * "Notify me" emails in Upstash Redis. Keys are namespaced per Vercel environment, so a preview never mixes with
 * production:
 *   ll:<env>:notify     hash   email -> ISO time of the first sign-up (never shown on the site)
 *   ll:<env>:rl:*       short-lived rate-limit counters (hashed IP, 10 minutes)
 */
let client: Redis | null | undefined;

/** Tests swap in an in-memory stand-in. */
export function setRedisForTests(r: Redis | null | undefined) {
  client = r;
}

export function redis() {
  if (client !== undefined) return client;
  const url = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
  client = url && token ? new Redis({ url, token }) : null;
  return client;
}

const ns = () => `ll:${process.env.VERCEL_ENV || "local"}:`;

/** Sign-ups per visitor per 10 minutes. */
export const NOTIFY_RATE_LIMIT = 5;
const WINDOW_MS = 10 * 60 * 1000;

export type SaveResult = "saved" | "rate-limited" | "unavailable";

/** Stores one email. Signing up twice keeps the first date and still answers "saved", so nobody learns who is on the list. */
export async function saveEmail(email: string, ip: string, now = new Date()): Promise<SaveResult> {
  const r = redis();
  if (!r) return "unavailable";
  const key = ns();
  // The IP is only used here, hashed with the window, to stop floods. The key expires with the window.
  const windowId = Math.floor(now.getTime() / WINDOW_MS);
  const visitor = createHash("sha256").update(`${ip}|${windowId}`).digest("hex").slice(0, 16);
  const rl = `${key}rl:${visitor}:${windowId}`;
  const [count] = (await r.pipeline().incr(rl).expire(rl, WINDOW_MS / 1000).exec()) as [number, number];
  if (count > NOTIFY_RATE_LIMIT) return "rate-limited";
  await r.hsetnx(`${key}notify`, email, now.toISOString());
  return "saved";
}
