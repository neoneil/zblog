import Container from "@/components/site/container";
import { PageShell } from "@/components/site/page-shell";
import { requireAdmin } from "@/lib/auth/require-admin";
import { defaultEmailPackagePrices } from "@/features/services/lib/email-reading-order";
import { readEmailTarotPrices } from "@/features/services/lib/email-tarot-prices";
import { PriceForm } from "./price-form";

export const metadata = { title: "邮件塔罗套餐定价" };

export default async function AdminEmailTarotPage() {
  await requireAdmin("/admin/email-tarot");
  const prices = await readEmailTarotPrices();
  return (
    <PageShell>
      <Container>
        <div className="space-y-5 py-8">
          <h1 className="text-3xl font-semibold">邮件塔罗套餐定价</h1>
          {!prices && <p role="status">当前显示默认价格。请确认 Supabase 套餐价格表已建立。</p>}
          <PriceForm prices={prices ?? defaultEmailPackagePrices} />
        </div>
      </Container>
    </PageShell>
  );
}
