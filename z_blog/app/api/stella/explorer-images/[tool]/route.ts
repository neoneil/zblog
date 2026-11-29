import { signPng } from "@/features/star-message/storage";
import { stellaTools } from "@/features/stella/lib/explore-config";

export async function GET(request: Request, { params }: { params: Promise<{ tool: string }> }) {
  const { tool } = await params;
  if (!stellaTools.some(({ slug }) => (slug || "calculator") === tool)) {
    return new Response(null, { status: 404 });
  }

  try {
    const image = await fetch(await signPng(`stellar-explorer/${tool}.png`), {
      cache: "no-store",
      signal: AbortSignal.any([request.signal, AbortSignal.timeout(15000)]),
    });
    if (!image.ok || !image.body) return new Response(null, { status: 502 });
    return new Response(image.body, {
      headers: { "Content-Type": "image/png", "Cache-Control": "public, max-age=86400" },
    });
  } catch {
    return new Response(null, { status: 502 });
  }
}
