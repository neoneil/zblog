import { timingSafeEqual } from "node:crypto";
import { createAdminClient } from "@/lib/supabase/admin";
import { siteOrigin } from "@/features/billing/lib/stardust-config";
import { dailyLoveQuestion } from "@/features/tarot/lib/hierophant";
import { loveRemindersEnabled, nextReminderDate, reminderTable } from "@/features/tarot/lib/hierophant-reminders";

export const maxDuration = 60;

export async function GET(request: Request) {
  if (!loveRemindersEnabled()) return new Response(null, { status: 204 });
  const expected = Buffer.from(`Bearer ${process.env.CRON_SECRET}`);
  const actual = Buffer.from(request.headers.get("authorization") ?? "");
  if (actual.length !== expected.length || !timingSafeEqual(actual, expected)) {
    return new Response(null, { status: 401 });
  }

  const admin = createAdminClient();
  const now = new Date();
  const due = (limit: number) => admin.from(reminderTable)
    .select("user_id,token,language,next_send_at").eq("enabled", true).lte("next_send_at", now.toISOString())
    .order("next_send_at").order("user_id").limit(limit);

  const { data: recipients, error } = await due(20);
  if (error) return new Response(null, { status: 503 });
  const origin = siteOrigin();
  const results = await Promise.allSettled((recipients ?? []).map(async (entry) => {
    const { data, error } = await admin.auth.admin.getUserById(entry.user_id);
    if (error || !data.user?.email || !data.user.email_confirmed_at) return false;
    const active = await admin.from(reminderTable).select("user_id")
      .eq("user_id", entry.user_id).eq("enabled", true).eq("next_send_at", entry.next_send_at).maybeSingle();
    if (active.error || !active.data) return false;
    const unsubscribe = `${origin}/api/tarot/love-reminders/unsubscribe?token=${entry.token}`;
    const zh = entry.language === "zh";
    const question = dailyLoveQuestion(new Date(entry.next_send_at));
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
        "Content-Type": "application/json",
        "Idempotency-Key": `love-reminder-${entry.user_id}-${Date.parse(entry.next_send_at)}`,
      },
      body: JSON.stringify({
        from: process.env.CONTACT_FROM_EMAIL, to: [data.user.email],
        subject: zh ? "星辰之巢｜教皇的每周提醒" : "STELLARNESTS · Your weekly Hierophant reminder",
        text: `${question.title[zh ? "zh" : "en"]}\n\n${origin}${question.href}\n\n${zh ? "取消订阅" : "Unsubscribe"}: ${unsubscribe}`,
        headers: {
          "List-Unsubscribe": `<${unsubscribe}>`,
          "List-Unsubscribe-Post": "List-Unsubscribe=One-Click",
        },
      }),
      signal: AbortSignal.timeout(10000),
    });
    if (!response.ok) return false;
    const update = await admin.from(reminderTable).update({ next_send_at: nextReminderDate() })
      .eq("user_id", entry.user_id).eq("next_send_at", entry.next_send_at).eq("enabled", true);
    return !update.error;
  }));
  return Response.json({ sent: results.filter((item) => item.status === "fulfilled" && item.value).length });
}
