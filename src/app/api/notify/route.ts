import { parseNotifyRequest } from "@/lib/notify";
import { saveEmail } from "@/lib/notify-server";

export const runtime = "nodejs";

const json = (status: number, body: Record<string, unknown>) => Response.json(body, { status });

/** Stores a "Notify me" email (see src/lib/notify-server.ts). Emails are never shown on the site. */
export async function POST(req: Request) {
  // Only the site itself may sign people up.
  const origin = req.headers.get("origin");
  const host = req.headers.get("host");
  if (origin && host && new URL(origin).host !== host) return json(403, { error: "forbidden" });

  const text = await req.text();
  if (text.length > 1024) return json(413, { error: "too-large" });
  let raw: unknown;
  try {
    raw = JSON.parse(text);
  } catch {
    return json(400, { error: "invalid" });
  }

  const request = parseNotifyRequest(raw);
  if (request.kind === "invalid") return json(400, { error: "invalid" });
  if (request.kind === "bot") return json(200, { ok: true });

  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  try {
    const result = await saveEmail(request.email, ip);
    if (result === "rate-limited") return json(429, { error: "rate-limited" });
    if (result === "unavailable") return json(503, { error: "unavailable" });
    return json(200, { ok: true });
  } catch {
    return json(503, { error: "unavailable" });
  }
}
