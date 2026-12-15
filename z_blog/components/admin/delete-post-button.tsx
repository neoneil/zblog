"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { deleteTarotArticle } from "@/app/admin/tarot-column/actions";
import { deletePost } from "@/app/admin/posts/actions";

type DeletePostButtonProps = {
  postId: string;
  postTitle: string;
  tarotColumn?: boolean;
};

export default function DeletePostButton({
  postId,
  postTitle,
  tarotColumn = false,
}: DeletePostButtonProps) {
  const router = useRouter();

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  async function handleDelete() {
    if (loading || !window.confirm(`确定删除《${postTitle}》吗？`)) return;

    setLoading(true);
    setMessage("");

    try {
      const { error } = await (tarotColumn ? deleteTarotArticle : deletePost)(postId);
      if (error) {
        setMessage(error);
        return;
      }
      router.refresh();
    } catch {
      setMessage("删除失败，请重试。");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex flex-col items-end gap-2">
      <button
        type="button"
        onClick={handleDelete}
        disabled={loading}
        className="rounded border px-3 py-2 text-sm"
      >
        {loading ? "删除中..." : "删除"}
      </button>

      {message ? <p role="alert" className="text-sm text-[var(--danger)]">{message}</p> : null}
    </div>
  );
}
