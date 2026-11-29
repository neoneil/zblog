import "server-only";

export const reminderTable = "hierophant_reminders";

export function loveRemindersEnabled() {
  return process.env.HIEROPHANT_REMINDERS_ENABLED === "true" && Boolean(
    process.env.RESEND_API_KEY && process.env.CONTACT_FROM_EMAIL && process.env.CRON_SECRET
      && process.env.NEXT_PUBLIC_SITE_URL?.startsWith("https://"),
  ) && !process.env.STRIPE_SECRET_KEY?.startsWith("sk_test_");
}

export function nextReminderDate() {
  return new Date(Date.now() + 7 * 86400000).toISOString();
}
