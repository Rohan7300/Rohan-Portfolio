const globalAssistant = globalThis;
const WINDOW_MS = 10 * 60 * 1000;
const MAX_REQUESTS = 12;
const MAX_TRACKED_CLIENTS = 5000;
const chatLimits = globalAssistant.rohanAssistantLimits ??= new Map();

export function classifyGeminiFailure(status, providerStatus, providerMessage = "") {
  const message = providerMessage.toLowerCase();
  const quotaExhausted = status === 429
    || providerStatus === "RESOURCE_EXHAUSTED"
    || message.includes("quota")
    || message.includes("resource exhausted");

  if (quotaExhausted) {
    return {
      status: 503,
      error: "The assistant is out of service because its Google AI usage quota is exhausted. Please try again later.",
    };
  }
  if (status === 400 || status === 403 || status === 404) {
    return { status: 503, error: "The Google AI service configuration is invalid or unavailable." };
  }
  return { status: 502, error: "The assistant could not answer right now. Please try again later." };
}

function normalizeOrigin(url) {
  try {
    return new URL(url).origin;
  } catch {
    return "";
  }
}

export function isAssistantOriginAllowed(request) {
  const origin = request.headers.get("origin");
  if (!origin) return true;

  const allowed = new Set(
    [
      normalizeOrigin(request.url),
      normalizeOrigin(process.env.BETTER_AUTH_URL || ""),
      normalizeOrigin(process.env.SITE_URL || ""),
      process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "",
    ].filter(Boolean),
  );
  return allowed.has(origin);
}

export function isAssistantRequestAllowed(request) {
  const clientIp = request.headers.get("x-forwarded-for")?.split(",")[0].trim() || "unknown";
  const now = Date.now();
  const recent = (chatLimits.get(clientIp) || []).filter((timestamp) => now - timestamp < WINDOW_MS);
  if (recent.length >= MAX_REQUESTS) {
    chatLimits.set(clientIp, recent);
    return false;
  }

  recent.push(now);
  chatLimits.set(clientIp, recent);
  if (chatLimits.size > MAX_TRACKED_CLIENTS) chatLimits.clear();
  return true;
}

export async function readAssistantMessages(request) {
  if (!request.headers.get("content-type")?.includes("application/json")) {
    return { error: Response.json({ error: "Send JSON." }, { status: 415 }) };
  }

  const raw = await request.text();
  if (new TextEncoder().encode(raw).byteLength > 12000) {
    return { error: Response.json({ error: "Conversation is too long." }, { status: 413 }) };
  }

  let data;
  try {
    data = JSON.parse(raw);
  } catch {
    return { error: Response.json({ error: "Invalid JSON." }, { status: 400 }) };
  }

  if (!Array.isArray(data?.messages) || data.messages.length < 1 || data.messages.length > 8) {
    return { error: Response.json({ error: "Send up to 8 recent messages." }, { status: 400 }) };
  }

  const messages = [];
  for (const message of data.messages) {
    if (!message || !["user", "assistant"].includes(message.role) || typeof message.content !== "string") {
      return { error: Response.json({ error: "Invalid chat message." }, { status: 400 }) };
    }
    const content = message.content.trim();
    if (!content || content.length > 1200) {
      return { error: Response.json({ error: "Each message must be 1–1200 characters." }, { status: 400 }) };
    }
    messages.push({ role: message.role, content });
  }

  if (messages[messages.length - 1].role !== "user") {
    return { error: Response.json({ error: "The latest message must be from the user." }, { status: 400 }) };
  }

  return { messages };
}
