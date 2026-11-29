import { signPng } from "@/features/star-message/storage";
import catalogue from "@/features/tarot/data/hierophant-doors.json";

export async function GET(request: Request, { params }: { params: Promise<{ door: string }> }) {
  const { door } = await params;
  const item = catalogue.doors.find((entry) => entry.id === door);
  if (!item) return new Response(null, { status: 404 });
  try {
    const image = await fetch(await signPng(`hierophant-love/${item.image}`), {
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
