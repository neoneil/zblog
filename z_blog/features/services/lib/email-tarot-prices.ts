import "server-only";
import { createClient } from "@/lib/supabase/server";
import type { EmailPackagePrices } from "./email-reading-order";

export const emailPriceTable = "email_tarot_prices";

export async function readEmailTarotPrices(): Promise<EmailPackagePrices | null> {
  const db = await createClient();
  const { data, error } = await db.from(emailPriceTable)
    .select("price_1_cents,price_3_cents,price_6_cents").eq("id", true).maybeSingle();
  return error || !data ? null : { 1: data.price_1_cents, 3: data.price_3_cents, 6: data.price_6_cents };
}
