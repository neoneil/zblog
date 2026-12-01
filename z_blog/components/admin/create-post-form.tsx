"use client";

import { useState } from "react";
import { createPost } from "@/app/admin/posts/new/actions";

export default function CreatePostForm() {
  const [title, setTitle] = useState("");
  const [excerpt, setExcerpt] = useState("");
  const [content, setContent] = useState("");
  const [status, setStatus] = useState<"draft" | "published">("draft");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setMessage("");

    const form = e.currentTarget;
    try {
      const { error } = await createPost(new FormData(form));
      if (error) {
        setMessage(error);
        return;
      }
      form.reset();
      setMessage("文章创建成功");
      setTitle("");
      setExcerpt("");
      setContent("");
      setStatus("draft");
    } catch {
      setMessage("无法创建文章，请重试。");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4 max-w-2xl">
      <input
        className="w-full rounded border px-3 py-2"
        name="title"
        placeholder="标题"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
      />

      <textarea
        className="w-full rounded border px-3 py-2"
        name="excerpt"
        placeholder="摘要"
        value={excerpt}
        onChange={(e) => setExcerpt(e.target.value)}
        rows={3}
      />

      <textarea
        className="w-full rounded border px-3 py-2"
        name="content"
        placeholder={`# 标题

        ## 副标题

        在这里编写 Markdown 内容...

        - 条目 1
        - 条目 2

        **加粗文字**
        `}
        value={content}
        onChange={(e) => setContent(e.target.value)}
        rows={12}
      />

      <input
        type="file"
        name="cover"
        aria-label="封面图片（最多 5 MB）"
        accept="image/png,image/jpeg,image/webp,image/gif"
      />
      <select
        className="rounded border px-3 py-2"
        name="status"
        value={status}
        onChange={(e) => setStatus(e.target.value as "draft" | "published")}
      >
        <option value="draft">草稿</option>
        <option value="published">已发布</option>
      </select>

      <div>
        <button
          type="submit"
          disabled={loading}
          className="rounded border px-4 py-2"
        >
          {loading ? "保存中..." : "创建文章"}
        </button>
      </div>

      {message && <p>{message}</p>}
    </form>
  );
}
