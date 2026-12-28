"use server";

import { revalidatePath } from "next/cache";
import { getCurrentUserWithRole } from "@/lib/auth/current-user";
import { findSoulFamily } from "@/features/soul-quiz/families";
import { profilePayload, validAvatar } from "@/features/community/lib/model";

export async function saveCommunityProfile(form: FormData) {
  const { user, supabase } = await getCurrentUserWithRole();
  if (!user) return { status: "login" } as const;
  const payload = profilePayload(form);
  if (!payload || !validAvatar(payload.avatar_url, user.id, process.env.NEXT_PUBLIC_SUPABASE_URL || "")) return { status: "invalid" } as const;
  const { data: previous } = await supabase.from("community_profiles").select("username").eq("user_id", user.id).maybeSingle();
  // The server supplies ownership; client-provided user IDs and privilege roles are ignored.
  const save = (fields: Partial<typeof payload>) => previous
    ? supabase.from("community_profiles").update(fields).eq("user_id", user.id).select("user_id").single()
    : supabase.from("community_profiles").insert({ ...fields, user_id: user.id }).select("user_id").single();
  let { error } = await save(payload);
  if (error && ["42703", "PGRST204"].includes(error.code) && !payload.soul_family) {
    const fields = { ...payload };
    delete fields.soul_family;
    ({ error } = await save(fields));
  }
  if (error) return { status: error.code === "23505" ? "taken" : "error" } as const;
  revalidatePath("/community");
  revalidatePath(`/community/${payload.username}`);
  if (previous?.username && previous.username !== payload.username) revalidatePath(`/community/${previous.username}`);
  return { status: "ok" } as const;
}

export async function saveQuizSoulFamily(code: string) {
  const family = findSoulFamily(code);
  if (!family) return "error";

  const { user, supabase } = await getCurrentUserWithRole();
  if (!user) return "login";

  const { data, error } = await supabase.from("community_profiles")
    .update({ soul_family: family.code })
    .eq("user_id", user.id)
    .select("username,is_public")
    .maybeSingle();

  if (error) return "error";
  if (!data) return "profile";

  revalidatePath("/community");
  revalidatePath(`/community/${data.username}`);
  return data.is_public ? "public" : "private";
}
