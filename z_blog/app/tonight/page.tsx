import Container from "@/components/site/container";
import { PageShell } from "@/components/site/page-shell";
import TonightExperience from "@/components/site/tonight-experience";

import { getCurrentUserWithRole } from "@/lib/auth/current-user";
import { memberDailyDraw } from "@/features/star-message/member-draws";
import { readDraw, sydneyDay } from "@/features/star-message/daily";
import { starCardImage } from "@/features/star-message/storage";

export const metadata = { title: "摘一颗星星 · Tonight, the Stars Speak" };

export default async function TonightPage() {
  const day = sydneyDay();
  const { supabase, user, role } = await getCurrentUserWithRole();
  const adminId = role === "admin" ? user?.id : undefined;
  const browserDraw = await readDraw(adminId);
  const accountDraw = user ? await memberDailyDraw(supabase, user.id, day).catch(() => null) : null;
  const draw = adminId && browserDraw?.day === day ? browserDraw : accountDraw ?? browserDraw;
  const initial = draw?.day === day
    ? await starCardImage(draw.cardId).then((image) => ({ cardId: draw.cardId, drawId: draw.id, image })).catch(() => null)
    : null;
  return (
    <PageShell>
      <Container>
        <TonightExperience initial={initial} canRedraw={Boolean(adminId)} />
      </Container>
    </PageShell>
  );
}
