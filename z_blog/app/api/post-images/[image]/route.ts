import { GetObjectCommand } from "@aws-sdk/client-s3";
import { postMediaFilename } from "@/lib/post-media";
import { postImageStorage, postImageTypes } from "@/lib/post-image-storage";

export async function GET(request: Request, { params }: { params: Promise<{ image: string }> }) {
  const { image } = await params;
  if (!postMediaFilename.test(image)) return new Response(null, { status: 404 });

  const extension = image.slice(image.lastIndexOf(".") + 1);
  const audio = extension === "mp3";
  const range = audio ? request.headers.get("range") : null;
  if (range && !/^bytes=(?:\d+-\d*|-\d+)$/.test(range)) {
    return new Response(null, { status: 416 });
  }

  try {
    const { client, bucket } = await postImageStorage();
    const object = await client.send(new GetObjectCommand({
      Bucket: bucket,
      Key: `${audio ? "post-audio" : "post-images"}/${image}`,
      Range: range ?? undefined,
    }), { abortSignal: request.signal });
    if (!object.Body) return new Response(null, { status: 404 });
    const headers = new Headers({
      "Content-Type": audio ? "audio/mpeg" : postImageTypes[extension as keyof typeof postImageTypes],
      "Cache-Control": "public, max-age=31536000, immutable",
      "X-Content-Type-Options": "nosniff",
    });
    if (audio) headers.set("Accept-Ranges", "bytes");
    if (object.ContentRange) headers.set("Content-Range", object.ContentRange);
    if (object.ContentLength !== undefined) headers.set("Content-Length", String(object.ContentLength));
    return new Response(object.Body.transformToWebStream(), { headers, status: object.ContentRange ? 206 : 200 });
  } catch (error) {
    if (error instanceof Error && error.name === "InvalidRange") return new Response(null, { status: 416 });
    return new Response(null, { status: error instanceof Error && error.name === "NoSuchKey" ? 404 : 502 });
  }
}
