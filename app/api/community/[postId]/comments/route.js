import { randomUUID } from "node:crypto";
import { checkSameOrigin, isRateLimited, readJsonBody } from "@/lib/communityApi";
import { getCommunityWriter } from "@/lib/auth";
import { getCommunityCollection } from "@/lib/mongodb";

export const runtime = "nodejs";

export async function POST(request, context) {
  if (!checkSameOrigin(request)) return Response.json({ error: "Origin not allowed." }, { status: 403 });
  try {
    if (await isRateLimited(request, "comment", 20)) return Response.json({ error: "Too many replies. Try again later." }, { status: 429 });
  } catch {
    return Response.json({ error: "The community board is temporarily unavailable." }, { status: 503 });
  }

  let writer;
  try {
    writer = await getCommunityWriter(request.headers);
  } catch {
    return Response.json({ error: "Your session could not be verified." }, { status: 503 });
  }
  if (writer.error) return Response.json({ error: writer.error }, { status: writer.status });

  const { postId } = await context.params;
  if (typeof postId !== "string" || postId.length > 80) {
    return Response.json({ error: "Invalid post." }, { status: 400 });
  }

  const { data, error } = await readJsonBody(request, 3000);
  if (error) return error;

  const text = typeof data.text === "string" ? data.text.trim() : "";
  if (text.length < 1 || text.length > 240) return Response.json({ error: "A reply must be 1–240 characters." }, { status: 400 });

  const comment = { id: randomUUID(), userId: writer.user.id, name: writer.user.name, text, createdAt: new Date() };
  try {
    const collection = await getCommunityCollection();
    const post = await collection.findOne({ id: postId }, { projection: { comments: 1 } });
    if (!post) return Response.json({ error: "That post no longer exists." }, { status: 404 });
    if ((post.comments?.length ?? 0) >= 100) return Response.json({ error: "This thread has reached its reply limit." }, { status: 409 });

    await collection.updateOne({ id: postId }, { $push: { comments: comment } });
    return Response.json({ comment }, { status: 201 });
  } catch {
    return Response.json({ error: "Your reply could not be saved right now." }, { status: 503 });
  }
}