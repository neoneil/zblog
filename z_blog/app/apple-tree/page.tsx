import { GardenExperience } from "@/features/stellar-garden/garden";
import { loadGarden } from "@/features/stellar-garden/server";
import Image from "next/image";
import Container from "@/components/site/container";
import { PageShell } from "@/components/site/page-shell";
import { siteImage, siteImages } from "@/lib/site-images";
import { createClient } from "@/lib/supabase/server";
import { readServerUser } from "@/lib/supabase/server-reads";
import DiceExperience from "@/features/astrology-dice/dice-experience";
import { diceStep, latestStellarReading } from "@/features/astrology-dice/storage";
import type { DiceResult } from "@/features/astrology-dice/records";
import dignities from "@/features/astrology-dice/data/dignities.json";

const dignity = Object.fromEntries(dignities.map(({ id, states }) => [id, states]));

export const metadata = { title: "我的星辰苹果树 · My Stellar Apple Tree" };

export default async function AppleTreePage() {
  const { user, unavailable } = await readServerUser(await createClient());
  const [initial, garden] = await Promise.all([
    user ? diceStep(user.id, "resume") : Promise.resolve<DiceResult>({ status: unavailable ? "unavailable" : "empty" }),
    user ? loadGarden(user.id) : null,
  ]);
  const lastReading = user && initial.status === "empty" ? await latestStellarReading(user.id) : undefined;
  const current = lastReading ? { ...initial, row: lastReading } : initial;
  const { width, height } = siteImages["apple-tree-hero"];

  return (
    <PageShell>
      <Container>
        <div className="py-6 sm:py-10">
          <Image
            src={siteImage("apple-tree-hero")}
            data-brand-art
            alt="种下我的苹果树 · Plant My Apple Tree"
            width={width}
            height={height}
            sizes="(max-width: 1280px) 100vw, 1280px"
            priority
            className="block h-auto w-full rounded-[var(--radius-md)]"
          />
          <div className="mt-8 sm:mt-10">
            <DiceExperience signedIn={Boolean(user)} initial={current} dignity={dignity} planted={Object.fromEntries((garden?.apples ?? []).filter((apple) => apple.roll_id).map((apple) => [apple.roll_id, apple.id]))} />
          </div>
          <GardenExperience garden={garden} signedIn={Boolean(user)} />
        </div>
      </Container>
    </PageShell>
  );
}
