import "server-only";
import { createClient } from "@/lib/supabase/server";
import type { TarotReadingPrices } from "./tarot-reading-options";

export const tarotReadingPriceTable = "tarot_reading_prices";

export async function readTarotReadingPrices(): Promise<TarotReadingPrices | null> {
  const db = await createClient();
  const { data, error } = await db.from(tarotReadingPriceTable)
    .select("price_30_cents,price_45_cents,price_60_cents,price_90_cents")
    .eq("id", true).maybeSingle();
  if (error || !data) return null;
  return {
    30: data.price_30_cents,
    45: data.price_45_cents,
    60: data.price_60_cents,
    90: data.price_90_cents,
  };
}
