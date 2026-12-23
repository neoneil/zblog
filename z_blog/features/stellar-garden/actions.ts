"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { readServerUser } from "@/lib/supabase/server-reads";
import { stages, type Apple } from "./model";

const uuid = /^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i;
const refresh = () => {
  revalidatePath("/apple-tree");
  revalidatePath("/community");
  revalidatePath("/account");
};

export async function plantStellarSeed(rollId: string): Promise<{ ok: boolean; id?: string }> {
  const { user } = await readServerUser(await createClient());
  if (!user || !uuid.test(rollId)) return { ok: false };
  const { data, error } = await createAdminClient().rpc("plant_stellar_seed", { p_user: user.id, p_roll: rollId });
  if (error || typeof data !== "string") return { ok: false };
  refresh();
  revalidatePath("/heart-dice");
  return { ok: true, id: data };
}

export async function updateStellarApple(id: string, change: "grow" | "publish" | "private" | "save", text = "", stage?: number): Promise<boolean> {
  const { user } = await readServerUser(await createClient());
  if (!user || !uuid.test(id)) return false;
  const db = createAdminClient();
  const { data } = await db.from("stellar_apples").select("journal").eq("id", id).eq("user_id", user.id).maybeSingle();
  if (!data) return false;
  const journal = data.journal as Apple["journal"];
  const now = new Date().toISOString();
  const entry = typeof text === "string" ? text.trim() : "";
  let update;
  switch (change) {
    case "grow":
      if (journal.length !== stage || journal.length >= stages.length - 1 || !entry || entry.length > 1000) return false;
      update = { journal: [...journal, { text: entry, at: now }] };
      break;
    case "publish":
    case "private":
      update = { published_at: change === "publish" ? now : null };
      break;
    case "save":
      if (journal.length !== stages.length - 1) return false;
      update = { saved_at: now };
      break;
    default:
      return false;
  }
  const query = db.from("stellar_apples").update(update).eq("id", id).eq("user_id", user.id);
  const { data: saved } = await (change === "grow" ? query.eq("stage", stage) : query).select("id").maybeSingle();
  if (!saved) return false;
  refresh();
  return true;
}

export async function setStellarGardenPublic(isPublic: boolean): Promise<boolean> {
  const { user } = await readServerUser(await createClient());
  if (!user || typeof isPublic !== "boolean") return false;
  const { data } = await createAdminClient().from("stellar_gardens")
    .update({ published_at: isPublic ? new Date().toISOString() : null })
    .eq("user_id", user.id).select("user_id").maybeSingle();
  if (!data) return false;
  refresh();
  return true;
}
