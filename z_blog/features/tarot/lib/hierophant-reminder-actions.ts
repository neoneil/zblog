"use server";

import { revalidatePath } from "next/cache";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import { loveRemindersEnabled, nextReminderDate, reminderTable } from "./hierophant-reminders";

export async function setLoveReminder(enabled: boolean, language: "zh" | "en") {
  if (typeof enabled !== "boolean" || (language !== "en" && language !== "zh")) return false;
  const { data: { user } } = await (await createClient()).auth.getUser();
  if (!user || (enabled && (!loveRemindersEnabled() || !user.email_confirmed_at || !user.email))) return false;
  const table = createAdminClient().from(reminderTable);
  const { error } = enabled
    ? await table.upsert({ user_id: user.id, enabled, language, next_send_at: nextReminderDate() })
    : await table.update({ enabled: false }).eq("user_id", user.id);
  if (error) return false;
  revalidatePath("/tarot-ai/relationships");
  return true;
}
