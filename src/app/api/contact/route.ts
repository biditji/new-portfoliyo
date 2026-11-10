import { site } from "@/data/site";
import { messageBody, messageSubject, toDraft, validateMessage } from "@/lib/message";

/**
 * Delivers the messaging panel's form to the site's inbox through Resend.
 *   RESEND_API_KEY  required; without it this answers 503 and the panel hands
 *                   the message to the visitor's mail app instead
 *   CONTACT_FROM    optional sender on a domain verified with Resend. The
 *                   default sandbox sender only reaches the Resend account's
 *                   own address.
 */
const RESEND_URL = "https://api.resend.com/emails";
const DEFAULT_FROM = "Portfolio <onboarding@resend.dev>";
const MAX_BODY_BYTES = 16_000;
const TIMEOUT_MS = 10_000;

/* Best effort: per server instance, so it slows a bot down rather than stopping one. */
const WINDOW_MS = 10 * 60 * 1000;
const MAX_PER_WINDOW = 5;
const MAX_TRACKED = 5000;
const hits = new Map<string, number[]>();

function isLimited(key: string) {
  const now = Date.now();
  const recent = (hits.get(key) ?? []).filter((at) => now - at < WINDOW_MS);
  recent.push(now);
  if (hits.size >= MAX_TRACKED) hits.clear();
  hits.set(key, recent);
  return recent.length > MAX_PER_WINDOW;
}

const fail = (error: string, status: number) => Response.json({ error }, { status });

export async function POST(request: Request) {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) return fail("not_configured", 503);

  if (Number(request.headers.get("content-length") ?? 0) > MAX_BODY_BYTES) return fail("too_large", 413);

  let input: unknown;
  try {
    input = await request.json();
  } catch {
    return fail("invalid", 400);
  }
  if (typeof input !== "object" || input === null) return fail("invalid", 400);
  const fields = input as Record<string, unknown>;

  // Honeypot: only bots fill it. They get a success so they don't retry.
  if (fields.website) return Response.json({ ok: true });

  const draft = toDraft(fields);
  const errors = validateMessage(draft);
  if (Object.keys(errors).length > 0) return Response.json({ error: "invalid", errors }, { status: 400 });

  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  if (isLimited(ip)) return fail("rate_limited", 429);

  try {
    const res = await fetch(RESEND_URL, {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: process.env.CONTACT_FROM ?? DEFAULT_FROM,
        to: [site.email],
        reply_to: draft.email,
        subject: messageSubject(draft),
        text: messageBody(draft),
      }),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    if (!res.ok) {
      console.error("Contact delivery failed", res.status, await res.text());
      return fail("delivery_failed", 502);
    }
  } catch (err) {
    console.error("Contact delivery failed", err);
    return fail("delivery_failed", 502);
  }

  return Response.json({ ok: true });
}
