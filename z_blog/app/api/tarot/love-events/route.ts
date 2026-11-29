import { loveDoors } from "@/features/tarot/lib/hierophant";

const questionIds = new Set(loveDoors.flatMap((door) => door.questions.map(({ id }) => id)));

export async function POST(request: Request) {
  const { HIEROPHANT_GA4_ID: measurementId, HIEROPHANT_GA4_SECRET: apiSecret } = process.env;
  if (!measurementId || !apiSecret) return new Response(null, { status: 503 });
  if (request.headers.get("sec-fetch-site") !== "same-origin") return new Response(null, { status: 403 });

  try {
    const raw = await request.text();
    if (raw.length > 256) return new Response(null, { status: 413 });
    const { questionId, clientId } = JSON.parse(raw);
    if (!questionIds.has(questionId) || typeof clientId !== "string" || !/^\d{1,10}\.\d{1,10}$/.test(clientId)) {
      return new Response(null, { status: 400 });
    }

    const endpoint = new URL("https://www.google-analytics.com/mp/collect");
    endpoint.searchParams.set("measurement_id", measurementId);
    endpoint.searchParams.set("api_secret", apiSecret);
    const response = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        client_id: clientId,
        consent: { ad_user_data: "DENIED", ad_personalization: "DENIED" },
        events: [{ name: "love_spread_opened", params: { question_id: questionId } }],
      }),
      signal: AbortSignal.timeout(4000),
    });
    return new Response(null, { status: response.ok ? 204 : 502 });
  } catch {
    return new Response(null, { status: 400 });
  }
}
