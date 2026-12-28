"use client";

import Link from "next/link";
import { ArrowUpRight, CloudSun } from "lucide-react";
import styles from "./report-links.module.css";
import { usePreferences } from "@/components/site/preferences-provider";
import { ThothReadingLinks } from "./thoth-reading-links";
import { readGardenReport, reportSections } from "./model";

export function StellarReading({ value }: { value: string | null }) {
  const { t } = usePreferences();
  const report = readGardenReport(value);
  if (!report) return <p className="whitespace-pre-wrap break-words leading-relaxed">{value}</p>;
  return (
    <div className="space-y-4">
      {reportSections.map(({ key, zh, en }) => (
        <div key={key} className="space-y-1">
          <h3 className="font-semibold !text-[#edc891]">{t({ zh, en })}</h3>
          <p className="whitespace-pre-wrap break-words leading-relaxed">{report[key]}</p>
          {key === "shadow" && (
            <ThothReadingLinks card={report.thoth} />
          )}
          {key === "task" && (
            <div className="pt-2 text-sm">
              <Link href={`/weather?mood=${encodeURIComponent(report.weather.id)}`} className={`${styles.link} ${styles.weatherLink}`}>
                <CloudSun size={16} className="shrink-0 text-[#edc891]" aria-hidden />
                <span className="min-w-0 flex-1 [overflow-wrap:anywhere]">{t({ zh: `小熊心灵天气 · ${report.weather.zh}`, en: `Little Bear’s Inner Weather · ${report.weather.en}` })}</span>
                <ArrowUpRight size={16} className="shrink-0 text-[#edc891]" aria-hidden />
              </Link>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
