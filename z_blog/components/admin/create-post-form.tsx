"use client";

import { BlogImportanceField } from "@/components/admin/blog-importance-field";
import { EditorialTextEditor } from "@/components/editorial/text-editor";
import { type TextFormats } from "@/lib/editorial-format";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { savePost, uploadPostMedia } from "@/app/admin/posts/new/actions";
import { Button } from "@/components/ui/button";
import { postCategories } from "@/lib/post-categories";
import { postMediaFields, postMediaLimit, type PostMediaField } from "@/lib/post-media";

type EditablePost = {
  id: string;
  title: string;
  excerpt: string | null;
  content: string;
  status: string;
  importance?: number;
  text_formats?: TextFormats;
  blog_category_id?: number | null;
  content_after_image?: string | null;
} & Partial<Record<PostMediaField, string | null>>;

const fieldClass = "block w-full rounded-md border border-[var(--border)] bg-[var(--card)] px-3 py-2 text-[var(--text)]";

export default function CreatePostForm({ post }: { post?: EditablePost }) {
  const router = useRouter();
  const uploads = useRef(new Map<File, string>());
  const [removed, setRemoved] = useState<Partial<Record<PostMediaField, boolean>>>({});
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    setLoading(true);
    setMessage("");

    try {
      const oversized = postMediaFields.find(({ name }) => {
        const file = data.get(name);
        return file instanceof File && file.size > postMediaLimit;
      });
      if (oversized) throw new Error(`${oversized.label}不能超过 4 MB。`);

      for (const { name, kind, label } of postMediaFields) {
        const file = data.get(name);
        let url = removed[name] ? "" : post?.[name] ?? "";
        if (file instanceof File && file.size) {
          const cached = uploads.current.get(file);
          if (cached) {
            url = cached;
          } else {
            const media = new FormData();
            media.set("file", file);
            media.set("kind", kind);
            const result = await uploadPostMedia(media);
            if (!result.url) throw new Error(`${label}：${result.error}`);
            url = result.url;
            uploads.current.set(file, url);
          }
        }
        data.set(name, url);
      }

      const { error } = await savePost(data, post?.id);
      if (error) throw new Error(error);
      router.push("/admin/posts");
      router.refresh();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "保存失败，请重试。");
      setLoading(false);
    }
  }

  function mediaField(index: number) {
    const { name, label, kind } = postMediaFields[index];
    const existing = post?.[name];
    return (
      <div className="space-y-2 rounded-lg border border-[var(--border)] p-4">
        <label className="block space-y-2">
          <span className="font-medium">{label}（可选，最多 4 MB）</span>
          <input
            type="file"
            name={name}
            accept={kind === "audio" ? ".mp3,audio/mpeg" : "image/png,image/jpeg,image/webp,image/gif"}
            className={fieldClass}
          />
        </label>
        {existing && (
          <label className="flex flex-wrap items-center gap-2 text-sm">
            <a className="underline" href={existing} target="_blank" rel="noreferrer">查看当前文件</a>
            <input type="checkbox" checked={Boolean(removed[name])}
              onChange={(event) => setRemoved({ ...removed, [name]: event.target.checked })} />
            移除当前文件
          </label>
        )}
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit}>
      <fieldset disabled={loading} className="min-w-0 space-y-5">
        <div className="grid gap-4 sm:grid-cols-2">
          <EditorialTextEditor required name="title" label="文章标题" defaultValue={post?.title}
            ranges={post?.text_formats?.title} className={fieldClass} />
          <label className="space-y-2">
            <span>博客专栏</span>
            <select required name="blog_category_id" defaultValue={post?.blog_category_id ?? ""} className={fieldClass}>
              <option value="" disabled>请选择一个专栏</option>
              {postCategories.map(({ id, zh, en }) => (
                <option key={id} value={id}>{zh} · {en}</option>
              ))}
            </select>
          </label>
        </div>
        {mediaField(0)}
        {mediaField(3)}
        <EditorialTextEditor name="excerpt" label="摘要" rows={3} defaultValue={post?.excerpt}
          ranges={post?.text_formats?.excerpt} className={fieldClass} />
        <EditorialTextEditor name="content" label="正文前半段（Markdown）" rows={10} defaultValue={post?.content}
          ranges={post?.text_formats?.content} className={fieldClass} />
        {mediaField(1)}
        <EditorialTextEditor name="content_after_image" label="正文后半段（Markdown）" rows={10} defaultValue={post?.content_after_image}
          ranges={post?.text_formats?.content_after_image} className={fieldClass} />
        {mediaField(2)}
        <div className="flex flex-wrap items-end gap-4">
          <label className="space-y-2">
            <span>文章状态</span>
            <select name="status" defaultValue={post?.status ?? "draft"} className={fieldClass}>
              <option value="draft">草稿</option>
              <option value="published">已发布</option>
            </select>
          </label>
          <BlogImportanceField value={post?.importance} className={fieldClass} />
          <Button type="submit" variant="primary">{loading ? "保存中…" : post ? "更新文章" : "创建文章"}</Button>
        </div>
      </fieldset>
      {message && <p role="alert" className="mt-4 text-[var(--danger)]">{message}</p>}
    </form>
  );
}
