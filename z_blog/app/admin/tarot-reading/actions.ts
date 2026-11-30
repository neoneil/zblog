"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth/require-admin";
import { createAdminClient } from "@/lib/supabase/admin";
import { tarotReadingPriceTable } from "@/features/services/lib/tarot-reading-prices";
import { tarotDurations } from "@/features/services/lib/tarot-reading-options";

type State = { message: string; saved: boolean };

export async function saveTarotReadingPrices(_state: State, form: FormData): Promise<State> {
  await requireAdmin("/admin/tarot-reading");
  const [thirty, fortyFive, sixty, ninety] = tarotDurations.map((size) => {
    const value = form.get(`price-${size}`);
    return typeof value === "string" && /^\d{1,7}(?:\.\d{1,2})?$/.test(value)
      ? Math.round(Number(value) * 100) : NaN;
  });
  if (![thirty, fortyFive, sixty, ninety].every((price) => Number.isSafeInteger(price) && price >= 1 && price <= 100000000)) {
    return { saved: false, message: "请填写有效的澳元价格，最多保留两位小数。" };
  }
  const { error } = await createAdminClient().from(tarotReadingPriceTable).upsert({
    id: true, price_30_cents: thirty, price_45_cents: fortyFive, price_60_cents: sixty, price_90_cents: ninety,
  });
  if (error) return { saved: false, message: "未能保存价格。请确认套餐价格表已经建立后重试。" };
  for (const path of ["/admin/tarot-reading", "/", "/services", "/services/tarot-reading", "/cart"]) revalidatePath(path);
  return { saved: true, message: "四档套餐价格已保存。" };
}
