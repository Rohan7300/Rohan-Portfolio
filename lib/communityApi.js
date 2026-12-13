import { createHash } from "node:crypto";
import { getRateLimitCollection } from "@/lib/mongodb";

const WINDOW_MS = 10 * 60 * 1000;

export function checkSameOrigin(request) {
  const origin = request.headers.get("origin");
  const allowedOrigin = process.env.SITE_URL ?? new URL(request.url).origin;
  return !origin || origin === allowedOrigin;
}

export async function isRateLimited(request, action, limit) {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0].trim() ?? "unknown";
  const clientHash = createHash("sha256").update(ip).digest("hex");
  const windowNumber = Math.floor(Date.now() / WINDOW_MS);
  const key = `${action}:${clientHash}:${windowNumber}`;
  const collection = await getRateLimitCollection();

  try {
    const updated = await collection.findOneAndUpdate(
      { _id: key },
      {
        $inc: { count: 1 },
        $setOnInsert: { expiresAt: new Date((windowNumber + 2) * WINDOW_MS) },
      },
      { upsert: true, returnDocument: "after", includeResultMetadata: false },
    );
    return updated.count > limit;
  } catch (error) {
    if (error.code !== 11000) throw error;

    const updated = await collection.findOneAndUpdate(
      { _id: key },
      { $inc: { count: 1 } },
      { returnDocument: "after", includeResultMetadata: false },
    );
    return !updated || updated.count > limit;
  }
}

export async function readJsonBody(request, maxBytes = 5000) {
  if (!request.headers.get("content-type")?.includes("application/json")) {
    return { error: Response.json({ error: "Send JSON." }, { status: 415 }) };
  }

  const raw = await request.text();
  if (new TextEncoder().encode(raw).byteLength > maxBytes) {
    return { error: Response.json({ error: "Request body is too large." }, { status: 413 }) };
  }

  try {
    const data = JSON.parse(raw);
    if (!data || typeof data !== "object" || Array.isArray(data)) {
      return { error: Response.json({ error: "The request body must be a JSON object." }, { status: 400 }) };
    }
    return { data };
  } catch {
    return { error: Response.json({ error: "Invalid JSON." }, { status: 400 }) };
  }
}