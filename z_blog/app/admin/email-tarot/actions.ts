"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth/require-admin";
import { createAdminClient } from "@/lib/supabase/admin";
import { emailPriceTable } from "@/features/services/lib/email-tarot-prices";
import { emailPackageSizes } from "@/features/services/lib/email-reading-order";

type State = { message: string; saved: boolean };

export async function saveEmailTarotPrices(_state: State, form: FormData): Promise<State> {
  await requireAdmin("/admin/email-tarot");
  const [one, three, six] = emailPackageSizes.map((size) => {
    const value = form.get(`price-${size}`);
    return typeof value === "string" && /^\d{1,7}(?:\.\d{1,2})?$/.test(value)
      ? Math.round(Number(value) * 100) : NaN;
  });
  if (![one, three, six].every((price) => Number.isSafeInteger(price) && price >= 1 && price <= 100000000)) {
    return { saved: false, message: "请填写有效的澳元价格，最多保留两位小数。" };
  }
  const { error } = await createAdminClient().from(emailPriceTable).upsert({
    id: true, price_1_cents: one, price_3_cents: three, price_6_cents: six,
  });
  if (error) return { saved: false, message: "未能保存价格。请确认套餐价格表已经建立后重试。" };
  for (const path of ["/admin/email-tarot", "/", "/services", "/services/personal-tarot-reading-by-email", "/cart"]) revalidatePath(path);
  return { saved: true, message: "三档套餐价格已保存。" };
}
