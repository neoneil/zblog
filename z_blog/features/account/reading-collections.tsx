"use client";

import { useRef, useState, useTransition, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { loveDoors } from "@/features/tarot/lib/hierophant";
import dynamic from "next/dynamic";
import { usePreferences } from "@/components/site/preferences-provider";
import { Button, ButtonLink } from "@/components/ui/button";
import { isTarotReadingMode, tarotModes } from "@/lib/tarot/reading-modes";
import { useCollectionDelete } from "./collection-delete";
import { getMyReading, updateMyLoveMirror } from "./actions";
import type { ArchivedReadingSku, ReadingDetail, ReadingSummary } from "./reading-archive";

const ReadingDetailPanel = dynamic(() => import("./reading-detail-panel"));
const groups = [
  { id: "tarot-collection", title: { zh: "我的塔罗收藏", en: "My Tarot Collection" },
    href: "/tarot-ai", open: { zh: "去塔罗解读", en: "Open Tarot Readings" }, skus: ["waite-single", "waite-multi"] },
  { id: "natal-collection", title: { zh: "我的星盘收藏（个人）", en: "My Natal Chart Collection" },
    href: "/astroplate", open: { zh: "去个人星盘", en: "Open Natal Charts" }, skus: ["natal"] },
  { id: "synastry-collection", title: { zh: "我的星盘收藏（双人）", en: "My Synastry Collection" },
    href: "/synastry", open: { zh: "去双人合盘", en: "Open Synastry" }, skus: ["synastry"] },
] satisfies { id: string; title: { zh: string; en: string }; href: string; open: { zh: string; en: string }; skus: ArchivedReadingSku[] }[];

function ReadingEntry({ record, title, loveMirror = false }: { record: ReadingSummary; title: string; loveMirror?: boolean }) {
  const { language, t } = usePreferences();
  const [detail, setDetail] = useState<ReadingDetail | null>(null);
  const [failed, setFailed] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [pending, startTransition] = useTransition();
  const requested = useRef(false);
  const router = useRouter();
  const [reflection, setReflection] = useState("");
  const [notice, setNotice] = useState("");
  const time = record.completed_at ?? record.created_at;
  const date = new Intl.DateTimeFormat(language === "zh" ? "zh-CN" : "en-AU", {
    timeZone: "Australia/Sydney", dateStyle: "medium", timeStyle: "short",
  }).format(new Date(time));

  function load() {
    if (requested.current) return;
    requested.current = true;
    setFailed(false);
    startTransition(async () => {
      try {
        const report = await getMyReading(record.id);
        if (!report) throw new Error("Reading unavailable");
        setDetail(report);
        const saved = (report.result as { reflection?: unknown } | null)?.reflection;
        setReflection(typeof saved === "string" ? saved : "");
      } catch {
        requested.current = false;
        setFailed(true);
      }
    });
  }

  function changeMirror(value: string) {
    setNotice("");
    startTransition(async () => {
      try {
        if (!(await updateMyLoveMirror(record.id, value))) throw new Error("Update failed");
        setNotice(t({ zh: "反思已保存。", en: "Reflection saved." }));
        router.refresh();
      } catch {
        setNotice(t({ zh: "未能保存更改，请重试。", en: "Your changes could not be saved. Try again." }));
      }
    });
  }

  return (
    <details
      className="group min-w-0 flex-1 rounded-lg border border-[var(--border)] bg-[var(--card)]"
      onToggle={(event) => {
        const open = event.currentTarget.open;
        setExpanded(open);
        if (open) load();
      }}
    >
      <summary className="cursor-pointer px-4 py-3 focus-visible:outline-2 focus-visible:outline-[var(--primary)] sm:px-5">
        <span className="ml-2 font-semibold">{title}</span>
        <span className="ml-2 inline-block text-sm text-[var(--text-soft)]">
          {record.completed_at ? t({ zh: "解读完成", en: "Reading completed" }) : t({ zh: "记录日期", en: "Record date" })}
          {" · "}<time dateTime={time}>{date}</time>
        </span>
      </summary>
      <div className="min-w-0 border-t border-[var(--border)] p-4 sm:p-6">
        {pending && <p role="status">{t({ zh: "正在读取解读…", en: "Loading reading…" })}</p>}
        {failed && <div className="space-y-3">
          <p role="status">{t({ zh: "暂时无法读取这次解读。", en: "This reading could not be loaded." })}</p>
          <Button size="sm" variant="secondary" onClick={load}>{t({ zh: "重试", en: "Retry" })}</Button>
        </div>}
        {expanded && detail && <ReadingDetailPanel detail={detail} />}
        {loveMirror && detail && (
          <div className="mt-5 space-y-3 border-t border-[var(--border)] pt-5">
            <label className="block space-y-2">
              <span>{t({ zh: "我的私人反思", en: "My private reflection" })}</span>
              <textarea rows={4} maxLength={2000} value={reflection} disabled={pending}
                onChange={(event) => setReflection(event.target.value)}
                className="block w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] p-3" />
            </label>
            <div className="flex flex-wrap gap-3">
              <Button size="sm" disabled={pending} onClick={() => changeMirror(reflection)}>{t({ zh: "保存反思", en: "Save reflection" })}</Button>

            </div>
            {notice && <p role="status">{notice}</p>}
          </div>
        )}
      </div>
    </details>
  );
}

function ReadingList({ records, loveMirror = false }: { records: ReadingSummary[]; loveMirror?: boolean }) {
  const { t } = usePreferences();
  const deletion = useCollectionDelete("reading");
  const visible = records.filter(({ id }) => !deletion.hidden.includes(id));
  return (
    <>
      {deletion.toolbar(visible.map(({ id }) => id))}
      {visible.map((record) => {
        const title = isTarotReadingMode(record.mode) ? t(tarotModes[record.mode].title)
          : record.sku === "natal" ? t({ zh: "个人星盘解读", en: "Natal chart reading" })
          : record.sku === "synastry" ? t({ zh: "双人合盘解读", en: "Synastry reading" })
          : t({ zh: "塔罗解读", en: "Tarot reading" });
        return (
          <div key={record.id} className="flex items-start gap-2">
            <div className="pt-1">{deletion.controls(record.id, title)}</div>
            <ReadingEntry record={record} title={title} loveMirror={loveMirror} />
          </div>
        );
      })}
    </>
  );
}

export function ReadingCollections({
  records,
  unavailable = records === undefined,
  signedIn = false,
  between,
}: {
  records?: ReadingSummary[];
  unavailable?: boolean;
  signedIn?: boolean;
  between?: ReactNode;
}) {
  const { t } = usePreferences();
  const mirrors = (records ?? []).filter((record) => record.mode?.startsWith("relationship-"));
  const explored = new Set(mirrors.map((record) => record.mode));
  const opened = loveDoors.filter((door) => door.questions.some((question) => explored.has(`relationship-${question.id}`))).length;
  return (
    <>
      <section id="love-mirrors" aria-labelledby="love-mirrors-title" className="scroll-mt-24 space-y-4">
        <h2 id="love-mirrors-title" className="text-2xl font-semibold">{t({ zh: "我的 121 面爱情之镜", en: "My 121 Mirrors of Love" })}</h2>
        {signedIn ? (
          <>
            <div className="space-y-4 rounded-lg border border-[var(--border)] bg-[var(--card)] p-5">
              <p className="text-sm text-[var(--text-soft)]">{t({ zh: "这里保存你的解读和反思，供你回看。记录默认私密，会保留到你删除为止。删除记录不会移除付款流水。", en: "Your private readings and reflections are kept here for review until you delete them. Deleting a reading leaves its payment record intact." })}</p>
              <div className="grid grid-cols-3 gap-3 text-center text-sm">
                <p><strong className="block text-xl">{explored.size}</strong>{t({ zh: "已探索问题", en: "Questions explored" })}</p>
                <p><strong className="block text-xl">{opened}</strong>{t({ zh: "已开启主题", en: "Doors opened" })}</p>
                <p><strong className="block text-xl">{mirrors.filter((record) => record.has_reflection === "true").length}</strong>{t({ zh: "个人反思", en: "Private reflections" })}</p>
              </div>
              <progress max={121} value={explored.size} className="w-full accent-[var(--primary)]" aria-label={t({ zh: "爱情之镜探索进度", en: "Mirrors of Love progress" })} />
              {unavailable && <p role="status">{t({ zh: "部分解读记录暂时无法读取。", en: "Some readings are temporarily unavailable." })}</p>}
              <ButtonLink href="/tarot-ai/relationships" size="sm" variant="secondary">{t({ zh: "探索爱情之门", en: "Explore the doors of love" })}</ButtonLink>
            </div>
            <ReadingList records={mirrors} loveMirror />
          </>
        ) : (
          <ButtonLink href="/login?next=%2Faccount%23love-mirrors" variant="secondary">{t({ zh: "登录查看我的爱情之镜", en: "Sign in to view My Mirrors of Love" })}</ButtonLink>
        )}
      </section>
      {between}
      {groups.map((group) => {
        const entries = (records ?? []).filter((item) => group.skus.some((sku) => sku === item.sku));
        return (
          <section key={group.id} id={group.id} aria-labelledby={`${group.id}-title`} className="scroll-mt-24 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 id={`${group.id}-title`} className="text-2xl font-semibold">{t(group.title)}</h2>
              <ButtonLink href={group.href} size="sm" variant="secondary">{t(group.open)}</ButtonLink>
            </div>
            {unavailable && <p role="status" className="text-sm text-[var(--text-soft)]">
              {t({ zh: "部分解读记录暂时无法读取。", en: "Some readings are temporarily unavailable." })}
            </p>}
            {!unavailable && !entries.length && <p className="text-sm text-[var(--text-soft)]">
              {t({ zh: "还没有生成过解读。", en: "No readings yet." })}
            </p>}
            {signedIn && <ReadingList records={entries} />}
          </section>
        );
      })}
    </>
  );
}
