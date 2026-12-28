"use client";

import { usePreferences } from "@/components/site/preferences-provider";
import type { WeatherReflection } from "./reflection-data";

export function WeatherReflectionHistory({ records, unavailable }: { records: WeatherReflection[]; unavailable: boolean }) {
  const { t } = usePreferences();
  const dates = new Map<string, WeatherReflection[]>();
  for (const record of records) {
    const entries = dates.get(record.entry_date) ?? [];
    entries.push(record);
    dates.set(record.entry_date, entries);
  }

  return (
    <section id="weather-reflection-history" className="space-y-3" aria-labelledby="weather-reflection-title">
      <h2 id="weather-reflection-title" className="text-2xl font-semibold">{t({ zh: "今日灵魂之问", en: "Daily reflection questions" })}</h2>
      {unavailable && <p className="text-sm">{t({ zh: "回答记录暂时无法加载。", en: "Your reflection history is temporarily unavailable." })}</p>}
      {!unavailable && dates.size === 0 && <p className="text-sm text-[var(--text-soft)]">{t({ zh: "保存的回答会出现在这里。", en: "Your saved answers will appear here." })}</p>}
      {[...dates].map(([date, entries]) => (
        <details key={date} className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-4">
          <summary className="cursor-pointer font-semibold">
            <time dateTime={date}>{date}</time> · {t({ zh: `${entries.length} 条回答`, en: `${entries.length} ${entries.length === 1 ? "answer" : "answers"}` })}
          </summary>
          <div className="mt-3 space-y-4">
            {entries.map((entry) => (
              <div key={entry.mood_id} className="space-y-1 border-t border-[var(--border)] pt-3">
                <p className="text-sm text-[var(--text-soft)]">{entry.mood}</p>
                <h3 className="font-semibold">{entry.question}</h3>
                <p className="whitespace-pre-wrap [overflow-wrap:anywhere]">{entry.answer}</p>
              </div>
            ))}
          </div>
        </details>
      ))}
    </section>
  );
}
