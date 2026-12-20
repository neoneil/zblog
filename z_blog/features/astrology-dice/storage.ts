import "server-only";
import { createAdminClient } from "@/lib/supabase/admin";
import type { DiceRecord, DiceResult } from "./records";

export async function diceStep(user: string, operation: string, fields: Record<string, unknown> = {}): Promise<DiceResult> {
  try {
    const { data, error } = await createAdminClient().rpc("astrology_dice_step", {
      p_user: user, p_operation: operation, ...fields,
    });
    return error || !data ? { status: "unavailable" } : data as DiceResult;
  } catch {
    return { status: "unavailable" };
  }
}

export async function loadDiceHistory(user: string) {
  try {
    const { data, error } = await createAdminClient().from("astrology_dice_rolls")
      .select("id,question,language,planet,sign,house,state,report,completed_at,base_house,target_house")
      .eq("user_id", user).eq("state", "ready").order("completed_at", { ascending: false });
    return { records: (data ?? []) as DiceRecord[], unavailable: Boolean(error) };
  } catch {
    return { records: [], unavailable: true };
  }
}

export async function latestStellarReading(user: string): Promise<DiceRecord | undefined> {
  try {
    const { data } = await createAdminClient().from("astrology_dice_rolls")
      .select("id,question,language,planet,sign,house,state,report,completed_at,base_house,target_house")
      .eq("user_id", user).eq("state", "ready").like("report", "stellar-garden-v1%")
      .order("completed_at", { ascending: false }).limit(1).maybeSingle();
    return data as DiceRecord | undefined ?? undefined;
  } catch {
    return undefined;
  }
}
