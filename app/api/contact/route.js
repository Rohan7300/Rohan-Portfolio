// Validates and rate-limits contact messages. It does not send email yet:
// connect a provider (Resend, SES, etc.) where marked below.
const WINDOW_MS = 10 * 60 * 1000;
const MAX_PER_WINDOW = 5;
const hits = new Map(); // in-memory; use Redis/Upstash if you run multiple instances

const EMAIL = /^[^\s@]{1,64}@[^\s@]{1,255}\.[^\s@]{2,}$/;
const json = (body, status = 200) => Response.json(body, { status });

function limited(ip) {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);
  recent.push(now);
  hits.set(ip, recent);
  if (hits.size > 5000) hits.clear();
  return recent.length > MAX_PER_WINDOW;
}

export async function POST(request) {
  const origin = request.headers.get("origin");
  const allowed = process.env.SITE_URL ?? new URL(request.url).origin;
  if (origin && origin !== allowed) return json({ error: "Origin not allowed." }, 403);

  if (!request.headers.get("content-type")?.includes("application/json")) {
    return json({ error: "Send JSON." }, 415);
  }

  const ip = request.headers.get("x-forwarded-for")?.split(",")[0].trim() ?? "unknown";
  if (limited(ip)) return json({ error: "Too many messages. Try again later." }, 429);

  const raw = await request.text();
  if (raw.length > 5000) return json({ error: "Message too large." }, 413);

  let data;
  try {
    data = JSON.parse(raw);
  } catch {
    return json({ error: "Invalid JSON." }, 400);
  }

  const name = typeof data.name === "string" ? data.name.trim() : "";
  const email = typeof data.email === "string" ? data.email.trim() : "";
  const message = typeof data.message === "string" ? data.message.trim() : "";

  if (data.website) return json({ ok: true }); // honeypot: pretend success to bots
  if (name.length < 2 || name.length > 80) return json({ error: "Enter your name (2–80 characters)." }, 400);
  if (!EMAIL.test(email)) return json({ error: "Enter a valid email address." }, 400);
  if (message.length < 10 || message.length > 2000) {
    return json({ error: "Message must be 10–2000 characters." }, 400);
  }

  // TODO: deliver the message here (email provider or database).
  console.log("contact message received", { name, email, length: message.length });
  return json({ ok: true });
}
