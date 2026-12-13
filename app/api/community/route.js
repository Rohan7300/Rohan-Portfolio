import { randomUUID } from "node:crypto";
import { checkSameOrigin, isRateLimited, readJsonBody } from "@/lib/communityApi";
import { getCommunityWriter } from "@/lib/auth";
import { getCommunityCollection, getCommunityImageBucket } from "@/lib/mongodb";
import { ObjectId } from "mongodb";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
const MAX_IMAGE_BYTES = 2 * 1024 * 1024;
const MAX_FORM_BYTES = MAX_IMAGE_BYTES + 32 * 1024;

function detectImageType(buffer) {
  if (buffer.length >= 8 && buffer.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]))) return "image/png";
  if (buffer.length >= 3 && buffer[0] === 255 && buffer[1] === 216 && buffer[2] === 255) return "image/jpeg";
  if (buffer.length >= 12 && buffer.toString("ascii", 0, 4) === "RIFF" && buffer.toString("ascii", 8, 12) === "WEBP") return "image/webp";
  return null;
}

async function readSubmission(request) {
  const contentType = request.headers.get("content-type") || "";
  if (contentType.includes("multipart/form-data")) {
    const declaredLength = Number(request.headers.get("content-length") || 0);
    if (declaredLength > MAX_FORM_BYTES) return { error: Response.json({ error: "Image uploads are limited to 2 MB." }, { status: 413 }) };

    let form;
    try {
      form = await request.formData();
    } catch {
      return { error: Response.json({ error: "Invalid multipart form." }, { status: 400 }) };
    }

    const image = form.get("image");
    if (image && typeof image.arrayBuffer === "function" && image.size > MAX_IMAGE_BYTES) {
      return { error: Response.json({ error: "Images must be 2 MB or smaller." }, { status: 413 }) };
    }
    const imageBuffer = image && typeof image.arrayBuffer === "function" && image.size > 0
      ? Buffer.from(await image.arrayBuffer())
      : null;
    const imageType = imageBuffer ? detectImageType(imageBuffer) : null;
    if (imageBuffer && !imageType) {
      return { error: Response.json({ error: "Use a valid JPEG, PNG, or WebP image." }, { status: 415 }) };
    }

    const alt = typeof form.get("alt") === "string" ? form.get("alt").trim() : "";
    if (imageBuffer && (alt.length < 3 || alt.length > 120)) {
      return { error: Response.json({ error: "Add a short image description (3–120 characters)." }, { status: 400 }) };
    }
    return { text: typeof form.get("text") === "string" ? form.get("text").trim() : "", imageBuffer, imageType, alt };
  }

  const { data, error } = await readJsonBody(request);
  if (error) return { error };
  return { text: typeof data.text === "string" ? data.text.trim() : "", imageBuffer: null, imageType: null, alt: "" };
}

export async function GET() {
  try {
    const collection = await getCommunityCollection();
    const posts = await collection
      .find({}, { projection: { _id: 0 } })
      .sort({ createdAt: -1 })
      .limit(50)
      .toArray();
    return Response.json({ posts });
  } catch {
    return Response.json({ error: "The community board is temporarily unavailable." }, { status: 503 });
  }
}

export async function POST(request) {
  if (!checkSameOrigin(request)) return Response.json({ error: "Origin not allowed." }, { status: 403 });
  try {
    if (await isRateLimited(request, "post", 8)) return Response.json({ error: "Too many posts. Try again later." }, { status: 429 });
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

  const submission = await readSubmission(request);
  if (submission.error) return submission.error;
  const { text, imageBuffer, imageType, alt } = submission;
  if (text.length > 600) return Response.json({ error: "A post must be 600 characters or fewer." }, { status: 400 });
  if (text.length < 2 && !imageBuffer) return Response.json({ error: "Write a message or attach an image." }, { status: 400 });

  const post = { id: randomUUID(), userId: writer.user.id, name: writer.user.name, text, image: null, comments: [], createdAt: new Date() };
  let uploadedImageId;
  try {
    const collection = await getCommunityCollection();
    if (imageBuffer) {
      const bucket = await getCommunityImageBucket();
      const upload = bucket.openUploadStream(`${post.id}.${imageType.split("/")[1]}`, {
        metadata: { postId: post.id, ownerId: writer.user.id, contentType: imageType },
      });
      uploadedImageId = await new Promise((resolve, reject) => {
        upload.once("error", reject);
        upload.once("finish", () => resolve(upload.id.toString()));
        upload.end(imageBuffer);
      });
      post.image = { id: uploadedImageId, contentType: imageType, alt };
    }
    await collection.insertOne(post);
    return Response.json({ post }, { status: 201 });
  } catch {
    if (uploadedImageId) {
      try {
        const bucket = await getCommunityImageBucket();
        await bucket.delete(new ObjectId(uploadedImageId));
      } catch { /* Leave a failed cleanup for later storage maintenance. */ }
    }
    return Response.json({ error: "Your post could not be saved right now." }, { status: 503 });
  }
}