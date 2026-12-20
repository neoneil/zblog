import "server-only";

import { createAdminClient } from "@/lib/supabase/admin";
import type { Apple, Garden, PublicGardenItem } from "./model";

export async function loadGarden(userId: string): Promise<Garden | null> {
  try {
    const db = createAdminClient();
    const created = await db.from("stellar_gardens").upsert({ user_id: userId }, { onConflict: "user_id", ignoreDuplicates: true });
    if (created.error) return null;

    const [garden, apples] = await Promise.all([
      db.from("stellar_gardens").select("published_at").eq("user_id", userId).single(),
      db.from("stellar_apples").select("*").eq("user_id", userId).order("created_at", { ascending: false }),
    ]);
    if (garden.error || apples.error) return null;
    return { published_at: garden.data.published_at, apples: apples.data as Apple[] };
  } catch {
    return null;
  }
}

export async function loadPublicGardens(): Promise<PublicGardenItem[]> {
  try {
    const { data, error } = await createAdminClient().from("stellar_garden_feed")
      .select("kind,published_at,apples")
      .order("published_at", { ascending: false }).order("entry_id").limit(30);
    if (error) return [];
    return data.map(({ kind, published_at, apples }, index) => ({
      id: `${kind}-${index}`, kind, publishedAt: published_at, apples,
    }));
  } catch {
    return [];
  }
}

export async function loadSavedStellarCards(userId: string): Promise<Apple[]> {
  try {
    const { data, error } = await createAdminClient().from("stellar_apples").select("*")
      .eq("user_id", userId).not("saved_at", "is", null).order("saved_at", { ascending: false });
    return error ? [] : data as Apple[];
  } catch {
    return [];
  }
}
