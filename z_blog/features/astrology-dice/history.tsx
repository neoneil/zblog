"use client";

import { useState } from "react";
import { Button, ButtonLink } from "@/components/ui/button";
import { StellarReading } from "@/features/stellar-garden/report";
import { usePreferences } from "@/components/site/preferences-provider";
import { deleteAstrologyDiceRecord } from "./actions";
import { diceFaces } from "./knowledge";
import type { DiceRecord } from "./records";

export function DiceHistory({ records, unavailable }: { records: DiceRecord[]; unavailable: boolean }) {
  const { t, language } = usePreferences();
  const [removed, setRemoved] = useState<string[]>([]);
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState(false);
  const visible = records.filter(({ id }) => !removed.includes(id));
  const date = new Intl.DateTimeFormat(language === "zh" ? "zh-CN" : "en-AU", {
    timeZone: "Australia/Sydney", dateStyle: "medium", timeStyle: "short",
  });

  async function remove(id: string) {
    if (busy || !window.confirm(t({ zh: "确定删除这条占星骰子记录？", en: "Delete this astrology dice record?" }))) return;
    setError(false);
    setBusy(id);
    try {
      const result = await deleteAstrologyDiceRecord(id);
      if (result.status !== "ok") throw new Error("Deletion failed");
      setRemoved((previous) => [...previous, id]);
    } catch {
      setError(true);
    } finally {
      setBusy(null);
    }
  }

  return (
    <section id="astrology-dice-history" aria-labelledby="dice-history-title" className="scroll-mt-24 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 id="dice-history-title" className="text-2xl font-semibold">{t({ zh: "占星骰子记录", en: "Astrology dice history" })}</h2>
        <ButtonLink href="/heart-dice#astrology-dice" variant="secondary">{t({ zh: "掷占星骰子", en: "Roll astrology dice" })}</ButtonLink>
      </div>
      {unavailable && <p role="status">{t({ zh: "暂时无法读取占星骰子记录。", en: "Astrology dice history is temporarily unavailable." })}</p>}
      {error && <p role="alert" className="text-[var(--danger)]">{t({ zh: "删除失败，请稍后重试。", en: "Could not delete this record. Try again later." })}</p>}
      {!unavailable && !visible.length && <p className="text-sm text-[var(--text-soft)]">{t({ zh: "还没有占星骰子记录。", en: "No astrology dice readings yet." })}</p>}
      <ul className="space-y-3">
        {visible.map((record) => {
          const { planet, sign, house } = diceFaces([record.planet, record.sign, record.house]);
          const result = language === "zh" ? `${planet.name_cn} · ${sign.name_cn} · 第 ${house.number} 宫` : `${planet.name_en} · ${sign.name_en} · House ${house.number}`;
          return (
            <li key={record.id} className="rounded-xl border border-[var(--border)] bg-[var(--card)]">
              <details id={`dice-record-${record.id}`} className="scroll-mt-24 p-4">
                <summary className="cursor-pointer break-words font-semibold">{record.question}</summary>
                <div className="mt-3 space-y-3">
                  <p>{result}</p>
                  <StellarReading value={record.report} />
                  {record.completed_at && <time dateTime={record.completed_at} className="block text-sm text-[var(--text-soft)]">{date.format(new Date(record.completed_at))}</time>}
                  <Button type="button" size="sm" variant="danger" disabled={Boolean(busy)} onClick={() => void remove(record.id)}>
                    {busy === record.id ? t({ zh: "删除中…", en: "Deleting…" }) : t({ zh: "删除记录", en: "Delete record" })}
                  </Button>
                </div>
              </details>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
