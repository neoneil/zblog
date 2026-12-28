import "server-only";
import { createClient } from "@/lib/supabase/server";
import { emptyStats, literalSearch, PAGE_SIZE, PUBLIC_FIELDS, type CommunityProfile, type DirectoryFilters, type DirectoryStats } from "./model";

export async function communityDirectory(filters: DirectoryFilters) {
  const supabase = await createClient();
  function fetchMembers(familyColumn: boolean) {
    let query = supabase.from("community_profiles")
      .select(familyColumn ? `${PUBLIC_FIELDS},soul_family` : PUBLIC_FIELDS, { count: "exact" }).eq("is_public", true);
    if (filters.family && familyColumn) query = query.eq("soul_family", filters.family);
    if (filters.role) query = query.eq("member_type", filters.role);
    const term = literalSearch(filters.q);
    if (term) query = query.or(`display_name.ilike.%${term}%,username.ilike.%${term}%,location.ilike.%${term}%`);
    query = filters.sort === "name" ? query.order("display_name").order("user_id") : query.order("created_at", { ascending: false }).order("user_id");
    const start = (filters.page - 1) * PAGE_SIZE;
    return query.range(start, start + PAGE_SIZE - 1).overrideTypes<CommunityProfile[], { merge: false }>();
  }

  const [initial, stats] = await Promise.all([fetchMembers(true), supabase.rpc("community_directory_counts")]);
  let list = initial;
  const needsMigration = list.error?.code === "42703";
  if (needsMigration && !filters.family) list = await fetchMembers(false);
  const { data, count, error } = list;
  return {
    members: (data ?? []) as CommunityProfile[], count: count ?? 0,
    stats: (stats.data ?? emptyStats) as DirectoryStats,
    unavailable: Boolean(error || stats.error),
    familyAvailable: !needsMigration,
  };
}

export async function communityMember(username: string) {
  if (!/^[a-z0-9_]{3,32}$/.test(username)) return null;
  const supabase = await createClient();
  const { data, error } = await supabase.from("community_profiles").select("*").eq("username", username).eq("is_public", true).maybeSingle();
  if (error) return null;
  if (data) return data as CommunityProfile;
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;
  const { data: own } = await supabase.from("community_profiles").select("*")
    .eq("username", username).eq("user_id", user.id).maybeSingle();
  return own as CommunityProfile | null;
}

export async function relatedMembers(profile: CommunityProfile) {
  if (!profile.soul_family) return [];
  const supabase = await createClient();
  const { data } = await supabase.from("community_profiles").select(`${PUBLIC_FIELDS},soul_family`)
    .eq("is_public", true).eq("soul_family", profile.soul_family).neq("user_id", profile.user_id)
    .order("created_at", { ascending: false }).limit(4);
  return (data ?? []) as CommunityProfile[];
}
