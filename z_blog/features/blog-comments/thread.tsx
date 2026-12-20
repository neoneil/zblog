"use client";

import { useActionState, useState } from "react";
import { usePreferences } from "@/components/site/preferences-provider";
import { Button, ButtonLink } from "@/components/ui/button";
import CommentTime from "@/features/tarot-novel/components/comment-time";
import type { CommentState } from "./actions";

type Comment = { id: string; author_label: string; body: string; created_at: string };

const messages = {
  idle: { zh: "", en: "" },
  posted: { zh: "留言已发布。", en: "Comment posted." },
  invalid: { zh: "请输入 1–2000 字的留言。", en: "Enter a comment of 1–2,000 characters." },
  "sign-in": { zh: "请重新登录后发布。", en: "Sign in again to post." },
  failed: { zh: "留言发布失败，请重试。", en: "Could not post your comment. Try again." },
};

export function CommentThread({ comments, available, signedIn, loginHref, publish, deleteCommentAction }: {
  comments: Comment[];
  available: boolean;
  signedIn: boolean;
  loginHref: string;
  deleteCommentAction?: (form: FormData) => Promise<boolean>;
  publish: (state: CommentState, data: FormData) => Promise<CommentState>;
}) {
  const { t } = usePreferences();
  const [body, setBody] = useState("");
  const [state, submit, pending] = useActionState<CommentState, FormData>(async (previous, data) => {
    const result = await publish(previous, data);
    if (result.status === "posted") setBody("");
    return result;
  }, { status: "idle" });

  return (
    <section id="blog-comments" aria-labelledby="blog-comments-title" className="mx-auto mt-12 max-w-3xl scroll-mt-24 space-y-5 rounded-2xl border border-[var(--border)] bg-[var(--card-muted)] p-5 sm:p-7">
      <h2 id="blog-comments-title" className="text-xl font-semibold text-[var(--primary)]">{t({ zh: "文章留言", en: "Comments" })}</h2>
      {!available && <p>{t({ zh: "留言暂时无法加载。", en: "Comments are temporarily unavailable." })}</p>}
      {available && (signedIn ? (
        <form action={submit} className="space-y-3">
          <label htmlFor="blog-comment-body" className="block text-sm">{t({ zh: "写下你的留言", en: "Write a comment" })}</label>
          <textarea id="blog-comment-body" name="body" required rows={4} maxLength={2000}
            value={body} onChange={(event) => setBody(event.target.value)} readOnly={pending}
            className="w-full rounded-lg border border-[var(--border)] bg-[var(--bg-soft)] p-3 text-[var(--text)]" />
          <Button type="submit" disabled={pending || !body.trim()}>
            {pending ? t({ zh: "发布中…", en: "Posting…" }) : t({ zh: "发布留言", en: "Post comment" })}
          </Button>
          <p role="status" className="text-sm empty:hidden">{t(messages[state.status])}</p>
        </form>
      ) : (
        <ButtonLink href={loginHref}>{t({ zh: "登录后留言", en: "Sign in to comment" })}</ButtonLink>
      ))}
      {available && (comments.length ? (
        <ul className="divide-y divide-[var(--border)] border-t border-[var(--border)]">
          {comments.map((comment) => (
            <li key={comment.id} className="space-y-2 py-4">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <span className="font-medium">{t({ zh: "用户", en: "Member" })} #{comment.author_label}</span>
                <div className="ml-auto flex flex-wrap items-center justify-end gap-3">
                  <CommentTime value={comment.created_at} />
                  {deleteCommentAction && <DeleteComment id={comment.id} deleteCommentAction={deleteCommentAction} />}
                </div>
              </div>
              <p className="whitespace-pre-wrap [overflow-wrap:anywhere]">{comment.body}</p>
            </li>
          ))}
        </ul>
      ) : <p className="text-sm text-[var(--text-soft)]">{t({ zh: "还没有留言。", en: "No comments yet." })}</p>)}
    </section>
  );
}


function DeleteComment({ id, deleteCommentAction }: {
  id: string;
  deleteCommentAction: (form: FormData) => Promise<boolean>;
}) {
  const { t } = usePreferences();
  const [failed, submit, pending] = useActionState<boolean, FormData>(async (_previous, form) => {
    try {
      return !(await deleteCommentAction(form));
    } catch {
      return true;
    }
  }, false);

  return (
    <form action={submit} onSubmit={(event) => {
      if (!window.confirm(t({ zh: "确定删除这条留言？", en: "Delete this comment?" }))) event.preventDefault();
    }} className="text-right">
      <input type="hidden" name="commentId" value={id} />
      <button type="submit" disabled={pending}
        className="rounded-md border border-rose-400/50 px-2.5 py-1 text-sm font-medium hover:bg-rose-400/15 focus-visible:outline focus-visible:outline-2 disabled:opacity-60">
        {pending ? t({ zh: "删除中…", en: "Deleting…" }) : t({ zh: "删除", en: "Delete" })}
      </button>
      {failed && <p role="alert" className="mt-1 text-xs">{t({ zh: "删除失败，请重试。", en: "Could not delete. Try again." })}</p>}
    </form>
  );
}
