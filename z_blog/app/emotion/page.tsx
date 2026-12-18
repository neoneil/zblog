import Image from "next/image";
import { PageSection, PageShell } from "@/components/site/page-shell";
import { siteImage, siteImages } from "@/lib/site-images";
import BearRoom, { BearRoomHeading } from "@/features/bear-room/bear-room";
import { readBearPlaylist } from "@/features/bear-room/read-playlist";

export const metadata = { title: "Emotion · 小熊情绪疗愈室" };

export default async function EmotionPage() {
  const episodes = await readBearPlaylist();
  const { width, height } = siteImages["emotion-hero"];
  return (
    <PageShell>
      <PageSection className="pb-0">
        <header className="relative isolate overflow-hidden rounded-3xl bg-[#261c38]">
          <Image src={siteImage("emotion-hero")} width={width} height={height} preload sizes="(max-width: 1440px) 100vw, 1440px" alt=""
            className="block h-auto min-h-64 w-full object-cover object-center" />
          <div className="absolute inset-0 flex items-end justify-center bg-gradient-to-t from-[#1d152d]/90 via-transparent to-transparent px-5 pb-6 text-center sm:items-center sm:justify-end sm:bg-gradient-to-l sm:from-[#1d152d]/80 sm:via-[#1d152d]/20 sm:pb-0 sm:pr-10 lg:pr-16">
            <BearRoomHeading />
          </div>
        </header>
      </PageSection>
      <PageSection>
        <div id="bear-room" className="scroll-mt-24">
          <BearRoom episodes={episodes} />
        </div>
      </PageSection>
    </PageShell>
  );
}
