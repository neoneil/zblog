import { readFile } from "node:fs/promises";
import { parseEnv } from "node:util";
import { signPng } from "@/features/star-message/storage";
import { siteImages } from "@/lib/site-images";

const allowed = new Set<string>(Object.values(siteImages).map(({ id }) => id));

export async function GET(request: Request, { params }: { params: Promise<{ asset: string }> }) {
  const { asset } = await params;
  const houseArt = /^garden-house-(0[1-9]|1[0-2])$/.exec(asset);
  if (!houseArt && !allowed.has(asset)) return new Response(null, { status: 404 });

  try {
    const env = process.env.NODE_ENV === "development"
      ? parseEnv(await readFile(".env.r2-target.local", "utf8"))
      : process.env;
    const extension = houseArt && houseArt[1] !== "01" ? "webp" : "png";
    const contentType = `image/${extension}`;
    const key = houseArt ? `apple-tree/houses/house-${houseArt[1]}.${extension}` : `site-refresh/${asset}.png`;
    const url = await signPng(key, undefined, env, contentType);
    const image = await fetch(url, {
      cache: "no-store",
      signal: AbortSignal.any([request.signal, AbortSignal.timeout(25000)]),
    });
    if (!image.ok || !image.body) return new Response(null, { status: 502 });

    return new Response(image.body, {
      headers: {
        "Content-Type": contentType,
        "Cache-Control": "public, max-age=31536000, immutable",
      },
    });
  } catch {
    return new Response(null, { status: 502 });
  }
}
