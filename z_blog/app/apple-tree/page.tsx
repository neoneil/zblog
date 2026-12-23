import { GardenExperience } from "@/features/stellar-garden/garden";
import { loadGarden } from "@/features/stellar-garden/server";
import Image from "next/image";
import Container from "@/components/site/container";
import { PageShell } from "@/components/site/page-shell";
import { siteImage, siteImages } from "@/lib/site-images";
import { createClient } from "@/lib/supabase/server";
import { readServerUser } from "@/lib/supabase/server-reads";
export const metadata = { title: "我的星辰苹果树 · My Stellar Apple Tree" };

export default async function AppleTreePage() {
  const { user } = await readServerUser(await createClient());
  const garden = user ? await loadGarden(user.id) : null;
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
          <GardenExperience garden={garden} signedIn={Boolean(user)} />
        </div>
      </Container>
    </PageShell>
  );
}
