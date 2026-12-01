import { GetObjectCommand } from "@aws-sdk/client-s3";
import { postImageStorage, postImageTypes } from "@/lib/post-image-storage";

export async function GET(request: Request, { params }: { params: Promise<{ image: string }> }) {
  const { image } = await params;
  const match = /^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}\.(png|jpg|webp|gif)$/.exec(image);
  if (!match) return new Response(null, { status: 404 });

  try {
    const { client, bucket } = await postImageStorage();
    const object = await client.send(new GetObjectCommand({
      Bucket: bucket,
      Key: `post-images/${image}`,
    }), { abortSignal: request.signal });
    if (!object.Body) return new Response(null, { status: 404 });
    return new Response(object.Body.transformToWebStream(), {
      headers: {
        "Content-Type": postImageTypes[match[1] as keyof typeof postImageTypes],
        "Cache-Control": "public, max-age=31536000, immutable",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch (error) {
    return new Response(null, { status: error instanceof Error && error.name === "NoSuchKey" ? 404 : 502 });
  }
}
