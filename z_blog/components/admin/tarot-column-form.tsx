"use client";

import { BlogImportanceField } from "@/components/admin/blog-importance-field";
import { EditorialTextEditor } from "@/components/editorial/text-editor";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { uploadPostMedia } from "@/app/admin/posts/new/actions";
import { saveTarotArticle } from "@/app/admin/tarot-column/actions";
import { Button, ButtonLink } from "@/components/ui/button";
import { postMediaLimit } from "@/lib/post-media";
import { tarotColumnAdminPath, tarotSectionNumbers, type TarotArticle } from "@/lib/tarot-column";

const fieldClass = "block w-full rounded-md border border-[var(--border)] bg-[var(--card)] px-3 py-2 text-[var(--text)]";
const mediaKinds = ["image", "audio"] as const;
const mediaLabels = { image: "图片", audio: "MP3 音频" };

export function TarotColumnForm({ article }: { article?: TarotArticle }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const uploads = useRef(new Map<string, { file: File; url: string }>());

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const form = new FormData(event.currentTarget);
    const fields = tarotSectionNumbers.flatMap((number) => mediaKinds.map((kind) => ({
      kind, number, name: `${kind}-${number}`,
    })));
    setError("");
    setBusy(true);
    try {
      for (const { name, number, kind } of fields) {
        const file = form.get(name);
        if (file instanceof File && file.size > postMediaLimit) {
          throw new Error(`第 ${number} 部分的${mediaLabels[kind]}不能超过 4 MB。`);
        }
      }
      for (const { name, number, kind } of fields) {
        const file = form.get(name);
        let url = form.has(`remove-${name}`) ? "" : article?.sections[number - 1]?.[kind] ?? "";
        if (file instanceof File && file.size) {
          const cached = uploads.current.get(name);
          if (cached?.file === file) {
            url = cached.url;
          } else {
            const media = new FormData();
            media.set("file", file);
            media.set("kind", kind);
            const result = await uploadPostMedia(media);
            if (!result.url) throw new Error(`第 ${number} 部分的${mediaLabels[kind]}：${result.error}`);
            url = result.url;
            uploads.current.set(name, { file, url });
          }
        }
        form.set(name, url);
      }
      const result = await saveTarotArticle(form, article?.id);
      if (result.error) throw new Error(result.error);
      router.push(tarotColumnAdminPath);
      router.refresh();
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : "保存失败，请重试。");
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit}>
      <fieldset disabled={busy} className="min-w-0 space-y-5">
        <EditorialTextEditor required name="title" label="文章标题" defaultValue={article?.title}
          ranges={article?.text_formats?.title} className={fieldClass} />
        <label className="block space-y-2">
          <span>副标题（可选）</span>
          <input name="subtitle" defaultValue={article?.subtitle ?? ""} className={fieldClass} />
        </label>
        {tarotSectionNumbers.map((number) => {
          const section = article?.sections[number - 1];
          return (
            <fieldset key={number} className="min-w-0 space-y-4 rounded-xl border border-[var(--border)] p-4 sm:p-6">
              <legend className="px-2 font-semibold">第 {number} 部分</legend>
              {mediaKinds.map((kind) => {
                const name = `${kind}-${number}`;
                const current = section?.[kind];
                return (
                  <div key={kind} className="space-y-2">
                    <label className="block space-y-2">
                      <span>{mediaLabels[kind]}（可选，最多 4 MB）</span>
                      <input type="file" name={name} className={fieldClass}
                        accept={kind === "audio" ? ".mp3,audio/mpeg" : "image/png,image/jpeg,image/webp,image/gif"}
                        onChange={() => uploads.current.delete(name)} />
                    </label>
                    {current && (
                      <div className="flex flex-wrap gap-4 text-sm">
                        <a href={current} target="_blank" rel="noreferrer" className="underline">查看当前{mediaLabels[kind]}</a>
                        <label><input type="checkbox" name={`remove-${name}`} /> 移除当前{mediaLabels[kind]}</label>
                      </div>
                    )}
                  </div>
                );
              })}
              <EditorialTextEditor name={`text-${number}`} label="正文（Markdown）" rows={7} defaultValue={section?.text}
                ranges={article?.text_formats?.[`text-${number}`]} className={fieldClass} />
            </fieldset>
          );
        })}
        <div className="flex flex-wrap items-end gap-4">
          <label className="space-y-2">
            <span>文章状态</span>
            <select name="status" defaultValue={article?.status ?? "draft"} className={fieldClass}>
              <option value="draft">草稿</option>
              <option value="published">已发布</option>
            </select>
          </label>
          <BlogImportanceField value={article?.importance} className={fieldClass} />
          <Button type="submit" variant="primary">{busy ? "保存中…" : "保存文章"}</Button>
          <ButtonLink href={tarotColumnAdminPath}>返回管理</ButtonLink>
        </div>
        {error && <p role="alert" className="text-[var(--danger)]">{error}</p>}
      </fieldset>
    </form>
  );
}
