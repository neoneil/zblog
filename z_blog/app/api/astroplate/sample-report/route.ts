import { readFile } from "node:fs/promises";
import { parseEnv } from "node:util";
import { GetObjectCommand, S3Client } from "@aws-sdk/client-s3";

export async function GET(request: Request) {
  try {
    const env = process.env.NODE_ENV === "development"
      ? parseEnv(await readFile(".env.r2-target.local", "utf8"))
      : process.env;
    const endpoint = env.CLOUDFLARE_R2_S3_API_ENDPOINT;
    const accessKeyId = env.CLOUDFLARE_R2_ACCESS_KEY_ID;
    const secretAccessKey = env.CLOUDFLARE_R2_SECRET_ACCESS_KEY;
    if (!endpoint || !accessKeyId || !secretAccessKey) return new Response(null, { status: 503 });

    const client = new S3Client({ region: "auto", endpoint, forcePathStyle: true, credentials: { accessKeyId, secretAccessKey } });
    const range = request.headers.get("range");
    const file = await client.send(new GetObjectCommand({
      Bucket: env.CLOUDFLARE_R2_BUCKET ?? "videos",
      Key: "site-refresh/stellarnests-daxiong-natal-sample-v1.pdf",
      ...(range && /^bytes=\d*-\d*$/.test(range) && { Range: range }),
    }), { abortSignal: AbortSignal.any([request.signal, AbortSignal.timeout(20000)]) });
    if (!file.Body) return new Response(null, { status: 502 });
    const disposition = new URL(request.url).searchParams.has("download") ? "attachment" : "inline";
    return new Response(file.Body.transformToWebStream(), {
      status: file.ContentRange ? 206 : 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `${disposition}; filename="STELLARNESTS-Daxiong-Sample-Report.pdf"`,
        "Accept-Ranges": "bytes",
        ...(file.ContentRange && { "Content-Range": file.ContentRange }),
        ...(file.ContentLength !== undefined && { "Content-Length": String(file.ContentLength) }),
        "Cache-Control": "public, max-age=3600",
      },
    });
  } catch (error) {
    const status = error instanceof Error && error.name === "InvalidRange" ? 416 : 502;
    return new Response(null, { status });
  }
}
