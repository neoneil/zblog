"use client";

import Link from "next/link";
import { usePreferences } from "@/components/site/preferences-provider";
import { readGardenReport, reportSections } from "./model";

export function StellarReading({ value }: { value: string | null }) {
  const { t, language } = usePreferences();
  const report = readGardenReport(value);
  if (!report) return <p className="whitespace-pre-wrap break-words leading-relaxed">{value}</p>;
  return (
    <div className="space-y-4">
      {reportSections.map(({ key, zh, en }) => (
        <div key={key} className="space-y-1">
          <h3 className="font-semibold !text-[#edc891]">{t({ zh, en })}</h3>
          <p className="whitespace-pre-wrap break-words leading-relaxed">{report[key]}</p>
          {key === "shadow" && (
            <p className="text-sm text-[#dbc6e3]">
              <Link href={`/thoth/tarot?card=${encodeURIComponent(report.thoth.id)}&lang=${language}`} className="underline underline-offset-2">
                {t({ zh: `透特塔罗延伸阅读 · ${report.thoth.zh}`, en: `Thoth Tarot · ${report.thoth.en}` })}
              </Link>
              {" "}{t({ zh: "（原创主题关联）", en: "(original thematic association)" })}
            </p>
          )}
          {key === "task" && (
            <p className="text-sm text-[#dbc6e3]">
              <Link href="/weather" className="underline underline-offset-2">
                {t({ zh: `小熊心灵天气 · ${report.weather.zh}`, en: `Little Bear’s Inner Weather · ${report.weather.en}` })}
              </Link>
            </p>
          )}
        </div>
      ))}
    </div>
  );
}
