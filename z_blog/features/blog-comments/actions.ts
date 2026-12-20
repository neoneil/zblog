"use server";

import { revalidatePath } from "next/cache";
import { getCurrentUserWithRole } from "@/lib/auth/current-user";
import { createClient } from "@/lib/supabase/server";
import { tarotArticleId } from "@/lib/tarot-column";

export type CommentTarget = { kind: "post" | "tarot"; id: string; path: string };
export type CommentState = { status: "idle" | "posted" | "invalid" | "sign-in" | "failed" };

export async function publishBlogComment(target: CommentTarget, _state: CommentState, form: FormData): Promise<CommentState> {
  const value = form.get("body");
  const body = typeof value === "string" ? value.trim() : "";
  if (!body || body.length > 2000 || !tarotArticleId.test(target.id)) return { status: "invalid" };

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { status: "sign-in" };

  const article = target.kind === "post" ? { post_id: target.id } : { tarot_article_id: target.id };
  const { error } = await supabase.from("blog_comments").insert({ ...article, body });
  if (error) return { status: "failed" };

  revalidatePath(target.path);
  return { status: "posted" };
}

export async function deleteBlogComment(target: CommentTarget, form: FormData): Promise<boolean> {
  const id = form.get("commentId");
  if (typeof id !== "string" || !tarotArticleId.test(id) || !tarotArticleId.test(target.id)) return false;

  const { supabase, role } = await getCurrentUserWithRole();
  if (role !== "admin") return false;

  const column = target.kind === "post" ? "post_id" : "tarot_article_id";
  const { data, error } = await supabase.from("blog_comments").delete()
    .eq("id", id).eq(column, target.id).select("id").maybeSingle();
  if (error || !data) return false;

  revalidatePath(target.path);
  return true;
}
