import { readFile } from "node:fs/promises";
import { parseEnv } from "node:util";
import { signPng } from "@/features/star-message/storage";
import { siteImages } from "@/lib/site-images";

const allowed = new Set<string>(Object.values(siteImages).map(({ id }) => id));

export async function GET(request: Request, { params }: { params: Promise<{ asset: string }> }) {
  const { asset } = await params;
  if (!allowed.has(asset)) return new Response(null, { status: 404 });

  try {
    const env = process.env.NODE_ENV === "development"
      ? parseEnv(await readFile(".env.r2-target.local", "utf8"))
      : process.env;
    const url = await signPng(`site-refresh/${asset}.png`, undefined, env);
    const image = await fetch(url, {
      cache: "no-store",
      signal: AbortSignal.any([request.signal, AbortSignal.timeout(25000)]),
    });
    if (!image.ok || !image.body) return new Response(null, { status: 502 });

    return new Response(image.body, {
      headers: {
        "Content-Type": "image/png",
        "Cache-Control": "public, max-age=31536000, immutable",
      },
    });
  } catch {
    return new Response(null, { status: 502 });
  }
}
