import Container from "@/components/site/container";
import { PageShell } from "@/components/site/page-shell";
import { requireAdmin } from "@/lib/auth/require-admin";
import { defaultTarotReadingPrices } from "@/features/services/lib/tarot-reading-options";
import { readTarotReadingPrices } from "@/features/services/lib/tarot-reading-prices";
import { PriceForm } from "./price-form";

export const metadata = { title: "塔罗在线咨询定价" };

export default async function AdminEmailTarotPage() {
  await requireAdmin("/admin/tarot-reading");
  const prices = await readTarotReadingPrices();
  return (
    <PageShell>
      <Container>
        <div className="space-y-5 py-8">
          <h1 className="text-3xl font-semibold">塔罗在线咨询定价</h1>
          {!prices && <p role="status">当前显示默认价格。请确认 Supabase 套餐价格表已建立。</p>}
          <PriceForm prices={prices ?? defaultTarotReadingPrices} />
        </div>
      </Container>
    </PageShell>
  );
}
