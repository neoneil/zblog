import { createAdminClient } from "@/lib/supabase/admin";
import { isRequestId } from "@/features/billing/lib/stardust-config";
import { reminderTable } from "@/features/tarot/lib/hierophant-reminders";

function tokenFrom(request: Request) {
  const token = new URL(request.url).searchParams.get("token");
  return isRequestId(token) ? token : null;
}

export function GET(request: Request) {
  if (!tokenFrom(request)) return new Response(null, { status: 400 });
  return new Response(
    '<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>STELLARNESTS · Unsubscribe</title><main><h1>取消订阅 · Unsubscribe</h1><form method="post"><button>停止每周教皇提醒 · Stop weekly Hierophant reminders</button></form></main></html>',
    { headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store", "Referrer-Policy": "no-referrer", "Content-Security-Policy": "default-src 'none'; form-action 'self'; base-uri 'none'; frame-ancestors 'none'" } },
  );
}

export async function POST(request: Request) {
  const token = tokenFrom(request);
  if (!token) return new Response(null, { status: 400 });
  const { error } = await createAdminClient().from(reminderTable).update({ enabled: false }).eq("token", token);
  if (error) return new Response(null, { status: 503 });
  return new Response("已取消订阅 · Unsubscribed", {
    headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" },
  });
}
