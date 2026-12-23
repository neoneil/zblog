import { SiteBanner } from "@/components/site/site-banner";
import Container from "@/components/site/container";
import { PageShell } from "@/components/site/page-shell";
import DiceExperience from "@/features/astrology-dice/dice-experience";
import { diceStep, latestStellarReading } from "@/features/astrology-dice/storage";
import type { DiceResult } from "@/features/astrology-dice/records";
import dignities from "@/features/astrology-dice/data/dignities.json";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import { readServerUser } from "@/lib/supabase/server-reads";

const dignity = Object.fromEntries(dignities.map(({ id, states }) => [id, states]));

export const metadata = { title: "心骰寻答案 · Heart Dice" };

export default async function HeartDicePage() {
  const { user, unavailable } = await readServerUser(await createClient());
  const initial: DiceResult = user
    ? await diceStep(user.id, "resume")
    : { status: unavailable ? "unavailable" : "empty" };
  const lastReading = user && initial.status === "empty" ? await latestStellarReading(user.id) : undefined;
  const current = lastReading ? { ...initial, row: lastReading } : initial;
  const planted: Record<string, string> = {};
  if (user && lastReading) {
    const { data } = await createAdminClient().from("stellar_apples").select("id")
      .eq("user_id", user.id).eq("roll_id", lastReading.id).maybeSingle();
    if (data) planted[lastReading.id] = data.id;
  }

  return (
    <PageShell>
      <Container>
        <div className="space-y-5 py-6 sm:space-y-8 sm:py-10">
          <SiteBanner name="heart-dice-hero" />
          <DiceExperience signedIn={Boolean(user)} initial={current} dignity={dignity} planted={planted} />
        </div>
      </Container>
    </PageShell>
  );
}
