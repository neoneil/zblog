import { createClient } from "@/lib/supabase/server";
import { readServerUser } from "@/lib/supabase/server-reads";

export async function getCurrentUserWithRole() {
  const supabase = await createClient();

  const { user } = await readServerUser(supabase);

  const role = user ? await getProfileRole(supabase, user.id) : null;

  return {
    supabase,
    user,
    role,
    canManagePosts: role === "admin" || role === "editor",
  };
}

export async function getProfileRole(supabase: Awaited<ReturnType<typeof createClient>>, userId: string) {
  const { data } = await supabase.from("profiles").select("role").eq("id", userId).single();
  return (data?.role as string | undefined) ?? null;
}
