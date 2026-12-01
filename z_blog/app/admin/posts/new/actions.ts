"use server";

import { randomUUID } from "node:crypto";
import { PutObjectCommand } from "@aws-sdk/client-s3";
import { revalidatePath } from "next/cache";
import { requireRole } from "@/lib/auth/require-user";
import { postImageStorage, postImageTypes } from "@/lib/post-image-storage";

function imageExtension(bytes: Buffer): keyof typeof postImageTypes | undefined {
  if (bytes.subarray(0, 8).equals(Buffer.from("89504e470d0a1a0a", "hex"))) return "png";
  if (bytes.subarray(0, 3).equals(Buffer.from("ffd8ff", "hex"))) return "jpg";
  if (bytes.toString("ascii", 0, 4) === "RIFF" && bytes.toString("ascii", 8, 12) === "WEBP") return "webp";
  if (["GIF87a", "GIF89a"].includes(bytes.toString("ascii", 0, 6))) return "gif";
}

export async function createPost(form: FormData) {
  const { supabase, user } = await requireRole(["admin", "editor"], "/", "/admin/posts/new");
  const title = String(form.get("title") ?? "").trim();
  const excerpt = String(form.get("excerpt") ?? "");
  const content = String(form.get("content") ?? "");
  const status = form.get("status");
  const slug = title.toLowerCase().replace(/\s+/g, "-")
    .replace(/[^\w\u4e00-\u9fa5-]+/g, "").replace(/--+/g, "-");
  if (!slug) return { error: "标题无法生成链接标识" };
  if (status !== "draft" && status !== "published") return { error: "文章状态无效" };

  let coverUrl: string | null = null;
  const cover = form.get("cover");
  if (cover instanceof File && cover.size > 0) {
    if (cover.size > 5 * 1024 * 1024) return { error: "封面图片不能超过 5 MB。" };
    const Body = Buffer.from(await cover.arrayBuffer());
    const extension = imageExtension(Body);
    if (!extension) return { error: "请上传 PNG、JPEG、WebP 或 GIF 图片。" };

    const filename = `${randomUUID()}.${extension}`;
    try {
      const { client, bucket } = await postImageStorage();
      await client.send(new PutObjectCommand({
        Bucket: bucket,
        Key: `post-images/${filename}`,
        Body,
        ContentType: postImageTypes[extension],
        IfNoneMatch: "*",
      }));
      coverUrl = `/api/post-images/${filename}`;
    } catch {
      return { error: "封面上传到 R2 失败，请重试。" };
    }
  }

  const { error } = await supabase.from("posts").insert({
    title, slug, excerpt: excerpt || null, content, status, author_id: user.id,
    cover_image: coverUrl,
    published_at: status === "published" ? new Date().toISOString() : null,
  });
  if (error) return { error: error.message };

  revalidatePath("/posts");
  revalidatePath("/admin/posts");
  return { error: null };
}
