"use server";

import { revalidatePath } from "next/cache";
import { requireRole } from "@/lib/auth/require-user";

export async function deletePost(postId: string) {
  const { supabase } = await requireRole(["admin", "editor"], "/", "/admin/posts");
  const { data, error } = await supabase
    .from("posts")
    .delete()
    .eq("id", postId)
    .select("slug")
    .maybeSingle();

  if (error) return { error: error.message };
  if (!data) return { error: "无法删除这篇文章，请刷新列表后重试。" };

  revalidatePath("/admin/posts");
  revalidatePath("/posts");
  revalidatePath("/posts/category/[category]", "page");
  revalidatePath(`/posts/${data.slug}`);
  return { error: null };
}
