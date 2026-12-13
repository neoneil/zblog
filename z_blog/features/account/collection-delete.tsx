"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { usePreferences } from "@/components/site/preferences-provider";
import { Button } from "@/components/ui/button";
import { deleteCollectionEntries } from "./actions";

export function useCollectionDelete(kind: "reading" | "star") {
  const { t } = usePreferences();
  const router = useRouter();
  const [selected, setSelected] = useState<string[]>([]);
  const [hidden, setHidden] = useState<string[]>([]);
  const [notice, setNotice] = useState("");
  const [pending, startTransition] = useTransition();

  function remove(ids: string[]) {
    if (!ids.length || pending || !window.confirm(t({
      zh: `确定删除这 ${ids.length} 条收藏记录？`,
      en: `Delete these ${ids.length} collection records?`,
    }))) return;
    setNotice("");
    startTransition(async () => {
      try {
        const result = await deleteCollectionEntries(kind, ids);
        setHidden((current) => [...current, ...result.removed]);
        setSelected((current) => current.filter((id) => !result.removed.includes(id)));
        if (result.removed.length) router.refresh();
        setNotice(result.failed
          ? t({ zh: "部分或全部记录未能删除，请重试。", en: "Some or all records could not be deleted. Try again." })
          : t({ zh: "已删除所选记录。", en: "Selected records deleted." }));
      } catch {
        setNotice(t({ zh: "删除失败，请重试。", en: "Deletion failed. Try again." }));
      }
    });
  }

  function toolbar(ids: string[]) {
    const checked = ids.filter((id) => selected.includes(id));
    const all = ids.length > 0 && checked.length === ids.length;
    return (
      <>
        {ids.length > 0 && (
          <div className="flex flex-wrap items-center gap-3">
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" checked={all} disabled={pending}
                onChange={() => setSelected(all ? [] : ids)} />
              {t({ zh: "全选", en: "Select all" })}
            </label>
            <Button type="button" size="sm" variant="danger" disabled={pending || !checked.length} onClick={() => remove(checked)}>
              {t({ zh: `删除所选（${checked.length}）`, en: `Delete selected (${checked.length})` })}
            </Button>
          </div>
        )}
        {notice && <p role="status" className="text-sm">{notice}</p>}
      </>
    );
  }

  function controls(id: string, title: string) {
    return (
      <div className="flex shrink-0 items-center justify-start gap-2">
        <input type="checkbox" checked={selected.includes(id)} disabled={pending}
          aria-label={t({ zh: `选择 ${title}`, en: `Select ${title}` })}
          onChange={(event) => {
            const checked = event.currentTarget.checked;
            setSelected((current) => checked ? [...current, id] : current.filter((item) => item !== id));
          }} />
        <Button type="button" size="sm" variant="ghost" className="text-[var(--danger)]"
          aria-label={t({ zh: `删除 ${title}`, en: `Delete ${title}` })} disabled={pending} onClick={() => remove([id])}>
          {t({ zh: "删除", en: "Delete" })}
        </Button>
      </div>
    );
  }

  return { hidden, toolbar, controls };
}
