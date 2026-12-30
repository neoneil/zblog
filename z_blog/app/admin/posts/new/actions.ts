"use server";

import { isMissingBlogImportance, readBlogImportance } from "@/lib/blog-importance";
import { readTextFormats } from "@/lib/editorial-format";

import { randomUUID } from "node:crypto";
import { PutObjectCommand } from "@aws-sdk/client-s3";
import { revalidatePath } from "next/cache";
import { requireRole } from "@/lib/auth/require-user";
import { createAdminClient } from "@/lib/supabase/admin";
import { postCategories } from "@/lib/post-categories";
import { postMediaFields, postMediaFilename, postMediaLimit } from "@/lib/post-media";
import { postImageStorage, postImageTypes } from "@/lib/post-image-storage";

function imageExtension(bytes: Buffer): keyof typeof postImageTypes | undefined {
  if (bytes.subarray(0, 8).equals(Buffer.from("89504e470d0a1a0a", "hex"))) return "png";
  if (bytes.subarray(0, 3).equals(Buffer.from("ffd8ff", "hex"))) return "jpg";
  if (bytes.toString("ascii", 0, 4) === "RIFF" && bytes.toString("ascii", 8, 12) === "WEBP") return "webp";
  if (["GIF87a", "GIF89a"].includes(bytes.toString("ascii", 0, 6))) return "gif";
}

export async function uploadPostMedia(form: FormData) {
  await requireRole(["admin", "editor"]);
  const file = form.get("file");
  if (!(file instanceof File) || !file.size || file.size > postMediaLimit) {
    return { error: "请选择最多 4 MB 的文件。" };
  }

  const body = Buffer.from(await file.arrayBuffer());
  const audio = form.get("kind") === "audio";
  const hasMp3Header = body.length >= 4 && (
    body.toString("ascii", 0, 3) === "ID3" ||
    (body[0] === 0xff && (body[1] & 0xe6) === 0xe2)
  );
  const image = audio ? undefined : imageExtension(body);
  if (audio ? !hasMp3Header || !/\.mp3$/i.test(file.name) : !image) {
    return { error: audio ? "请上传 MP3 文件。" : "请上传 PNG、JPEG、WebP 或 GIF 图片。" };
  }

  const filename = `${randomUUID()}.${audio ? "mp3" : image}`;
  try {
    const { client, bucket } = await postImageStorage();
    await client.send(new PutObjectCommand({
      Bucket: bucket,
      Key: `${audio ? "post-audio" : "post-images"}/${filename}`,
      Body: body,
      ContentType: image ? postImageTypes[image] : "audio/mpeg",
      IfNoneMatch: "*",
    }));
    return { url: `/api/post-images/${filename}` };
  } catch {
    return { error: "上传到 R2 失败，请重试。" };
  }
}

export async function savePost(form: FormData, id?: string) {
  const { supabase, user, profile } = await requireRole(["admin", "editor"]);
  const updateClient = id && profile.role === "admin" ? createAdminClient() : supabase;
  const title = String(form.get("title") ?? "").trim();
  const excerpt = String(form.get("excerpt") ?? "").trim();
  const category = postCategories.find(({ id }) => String(id) === form.get("blog_category_id"));
  const status = form.get("status");
  const importance = readBlogImportance(form);
  if (importance === null) return { error: "重要程度必须是有效的非负整数。" };
  if (!title) return { error: "请填写标题。" };
  if (!category) return { error: "请选择一个博客专栏。" };
  if (status !== "draft" && status !== "published") return { error: "文章状态无效。" };

  const existing = id
    ? await updateClient.from("posts").select("*").eq("id", id).maybeSingle()
    : null;
  if (existing && (existing.error || !existing.data)) {
    return { error: existing.error?.message ?? "找不到文章。" };
  }
  const previous = existing?.data;
  const slug = previous?.slug ?? title.toLowerCase().replace(/\s+/g, "-")
    .replace(/[^\w\u4e00-\u9fa5-]+/g, "").replace(/--+/g, "-");
  if (!slug) return { error: "标题无法生成链接标识。" };

  const media: Record<string, string | null> = {};
  for (const { name, kind } of postMediaFields) {
    const value = String(form.get(name) ?? "");
    const filename = value.slice("/api/post-images/".length);
    if (value && value !== previous?.[name] && (
      !value.startsWith("/api/post-images/") || !postMediaFilename.test(filename) ||
      filename.endsWith(".mp3") !== (kind === "audio")
    )) return { error: "文章媒体地址无效。" };
    media[name] = value || null;
  }

  const now = new Date().toISOString();
  const content = String(form.get("content") ?? "");
  const contentAfter = String(form.get("content_after_image") ?? "") || null;
  const payload = {
    text_formats: readTextFormats(form, { title, excerpt, content, content_after_image: contentAfter }),
    ...media,
    title, excerpt: excerpt || null, status, blog_category_id: category.id,
    content, content_after_image: contentAfter,
    published_at: status === "published" ? previous?.published_at ?? now : null,
  };
  const save = (includeImportance: boolean) => {
    const fields = includeImportance ? { ...payload, importance } : payload;
    return id
      ? updateClient.from("posts").update({ ...fields, updated_at: now }).eq("id", id).select("id").maybeSingle()
      : supabase.from("posts").insert({ ...fields, slug, author_id: user.id });
  };
  let result = await save(true);
  if (importance === 0 && isMissingBlogImportance(result.error)) result = await save(false);
  if (isMissingBlogImportance(result.error)) return { error: "请先在 Supabase 添加文章重要程度字段。" };
  if (result.error) return { error: result.error.message };
  if (id && !result.data) return { error: "未能更新这篇文章。请确认文章仍然存在，并且你有编辑权限。" };

  revalidatePath("/posts");
  revalidatePath("/admin/posts");
  revalidatePath(`/posts/${slug}`);
  return { error: null };
}
