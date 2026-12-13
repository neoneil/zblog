import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import { HierophantReminderControl, type ReminderState } from "@/features/tarot/components/hierophant-reminder-control";
import { loveRemindersEnabled, reminderTable } from "@/features/tarot/lib/hierophant-reminders";
import Container from "@/components/site/container";
import { SiteBanner } from "@/components/site/site-banner";
import { PageShell } from "@/components/site/page-shell";
import { HierophantExperience } from "@/features/tarot/components/hierophant-experience";
import { dailyLoveQuestion, hierophantTitle } from "@/features/tarot/lib/hierophant";

export const metadata = { title: hierophantTitle.zh + " · " + hierophantTitle.en };
export const dynamic = "force-dynamic";

async function reminderState(): Promise<ReminderState | null> {
  if (!loveRemindersEnabled()) return null;
  const { data: { user } } = await (await createClient()).auth.getUser();
  if (!user) return "guest";
  if (!user.email || !user.email_confirmed_at) return "unverified";
  const { data, error } = await createAdminClient().from(reminderTable).select("enabled").eq("user_id", user.id).maybeSingle();
  return error ? null : data?.enabled ? "subscribed" : "unsubscribed";
}

export default async function RelationshipCatalogPage() {
  const reminder = await reminderState().catch(() => null);
  return (
    <PageShell>
      <Container>
        <SiteBanner name="hierophant-hero" className="mt-6" />
        <HierophantExperience daily={dailyLoveQuestion(new Date())} analyticsEnabled={Boolean(process.env.HIEROPHANT_GA4_ID && process.env.HIEROPHANT_GA4_SECRET)}>
          {reminder && <HierophantReminderControl state={reminder} />}
        </HierophantExperience>
      </Container>
    </PageShell>
  );
}
