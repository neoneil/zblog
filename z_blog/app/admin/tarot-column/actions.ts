"use server";

import { isMissingBlogImportance, readBlogImportance } from "@/lib/blog-importance";
import { readTextFormats } from "@/lib/editorial-format";

import { revalidatePath } from "next/cache";
import { requireRole } from "@/lib/auth/require-user";
import { postMediaFilename } from "@/lib/post-media";
import { isMissingTarotSubtitle, tarotArticleId, tarotColumnAdminPath, tarotColumnPath, tarotSectionNumbers } from "@/lib/tarot-column";

function validMedia(url: string | null, audio: boolean) {
  const prefix = "/api/post-images/";
  return !url || (url.startsWith(prefix) && postMediaFilename.test(url.slice(prefix.length)) && url.endsWith(".mp3") === audio);
}

function refreshColumn(id: string) {
  revalidatePath("/posts");
  revalidatePath(tarotColumnAdminPath);
  revalidatePath(tarotColumnPath);
  revalidatePath(`${tarotColumnPath}/${id}`);
}

export async function saveTarotArticle(form: FormData, id?: string) {
  const { supabase } = await requireRole(["admin", "editor"], "/", tarotColumnAdminPath);
  const title = String(form.get("title") ?? "").trim();
  const subtitle = String(form.get("subtitle") ?? "").trim() || null;
  const status = form.get("status");
  const importance = readBlogImportance(form);
  if (importance === null) return { error: "重要程度必须是有效的非负整数。" };
  if (!title) return { error: "请输入文章标题。" };
  if (status !== "draft" && status !== "published") return { error: "请选择有效的发布状态。" };
  if (id && !tarotArticleId.test(id)) return { error: "文章编号无效。" };

  const sections = tarotSectionNumbers.map((number) => ({
    image: String(form.get(`image-${number}`) ?? "") || null,
    audio: String(form.get(`audio-${number}`) ?? "") || null,
    text: String(form.get(`text-${number}`) ?? ""),
  }));
  if (sections.some(({ image, audio }) => !validMedia(image, false) || !validMedia(audio, true))) {
    return { error: "图片或音频地址无效。" };
  }

  const textValues = Object.fromEntries(sections.map(({ text }, index) => [`text-${index + 1}`, text]));
  const payload = {
    title, status, sections,
    text_formats: readTextFormats(form, { ...textValues, title }),
    updated_at: new Date().toISOString(),
  };
  const save = (includeImportance: boolean, includeSubtitle: boolean) => {
    const fields = { ...payload, ...(includeImportance && { importance }), ...(includeSubtitle && { subtitle }) };
    const query = id
      ? supabase.from("tarot_column_articles").update(fields).eq("id", id)
      : supabase.from("tarot_column_articles").insert(fields);
    return query.select("id").single();
  };
  async function saveWithSubtitle(includeImportance: boolean) {
    const response = await save(includeImportance, true);
    return !subtitle && isMissingTarotSubtitle(response.error) ? save(includeImportance, false) : response;
  }
  let result = await saveWithSubtitle(true);
  if (importance === 0 && isMissingBlogImportance(result.error)) result = await saveWithSubtitle(false);
  if (isMissingTarotSubtitle(result.error)) return { error: "请先在 Supabase 添加王牌专栏副标题字段。" };
  if (isMissingBlogImportance(result.error)) return { error: "请先在 Supabase 添加文章重要程度字段。" };
  if (result.error) return { error: result.error.message };
  refreshColumn(result.data.id);
  return { error: null };
}

export async function deleteTarotArticle(id: string) {
  const { supabase } = await requireRole(["admin", "editor"], "/", tarotColumnAdminPath);
  if (!tarotArticleId.test(id)) return { error: "文章编号无效。" };
  const { error } = await supabase.from("tarot_column_articles").delete().eq("id", id).select("id").single();
  if (error) return { error: error.message };
  refreshColumn(id);
  return { error: null };
}
