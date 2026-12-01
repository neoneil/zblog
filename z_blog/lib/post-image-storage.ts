import "server-only";

import { readFile } from "node:fs/promises";
import { parseEnv } from "node:util";
import { S3Client } from "@aws-sdk/client-s3";

export async function postImageStorage() {
  const env = process.env.NODE_ENV === "development"
    ? parseEnv(await readFile(".env.r2-target.local", "utf8"))
    : process.env;
  const endpoint = env.CLOUDFLARE_R2_S3_API_ENDPOINT;
  const accessKeyId = env.CLOUDFLARE_R2_ACCESS_KEY_ID;
  const secretAccessKey = env.CLOUDFLARE_R2_SECRET_ACCESS_KEY;
  const bucket = env.CLOUDFLARE_R2_BUCKET ?? "videos";
  if (endpoint !== "https://86185b42d717ed89db3acf791fd4c795.r2.cloudflarestorage.com" ||
      bucket !== "videos" || !accessKeyId || !secretAccessKey) {
    throw new Error("Customer R2 is unavailable");
  }
  const client = new S3Client({
    region: "auto",
    endpoint,
    forcePathStyle: true,
    credentials: { accessKeyId, secretAccessKey },
  });
  return { client, bucket };
}

export const postImageTypes = {
  png: "image/png",
  jpg: "image/jpeg",
  webp: "image/webp",
  gif: "image/gif",
} as const;
