import { Readable } from "node:stream";
import { ObjectId } from "mongodb";
import { getCommunityCollection, getCommunityImageBucket } from "@/lib/mongodb";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const allowedTypes = new Set(["image/jpeg", "image/png", "image/webp"]);

export async function GET(_request, context) {
  const { fileId } = await context.params;
  if (!ObjectId.isValid(fileId)) return new Response(null, { status: 404 });

  try {
    const collection = await getCommunityCollection();
    const id = new ObjectId(fileId);
    const post = await collection.findOne({ "image.id": id.toString() }, { projection: { _id: 1 } });
    if (!post) return new Response(null, { status: 404 });

    const bucket = await getCommunityImageBucket();
    const file = await bucket.find({ _id: id }).next();
    const contentType = file?.metadata?.contentType;
    if (!file || !allowedTypes.has(contentType)) return new Response(null, { status: 404 });

    const stream = bucket.openDownloadStream(id);
    return new Response(Readable.toWeb(stream), {
      headers: {
        "Content-Type": contentType,
        "Content-Length": String(file.length),
        "Cache-Control": "public, max-age=3600, stale-while-revalidate=86400",
        "Content-Security-Policy": "default-src 'none'; sandbox",
        "Cross-Origin-Resource-Policy": "same-origin",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch {
    return new Response(null, { status: 503 });
  }
}