import { PageSection, PageShell } from "@/components/site/page-shell";
import BearRoom from "@/features/bear-room/bear-room";
import { readBearPlaylist } from "@/features/bear-room/read-playlist";

export const metadata = {
  title: "小熊情绪疗愈室",
  description: "在小熊情绪疗愈室，挑一个故事，给自己的感受留一点空间。",
};

export default async function BearRoomPage() {
  const episodes = await readBearPlaylist();
  return (
    <PageShell>
      <PageSection>
        <BearRoom episodes={episodes} />
      </PageSection>
    </PageShell>
  );
}
