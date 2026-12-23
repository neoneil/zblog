"use client";

import { useState } from "react";
import { BarChart3, Download, Orbit, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { OpenAIChartJson } from "@/lib/astrology/natal-chart";
import { natalChartGraphics, natalReportLabels, natalReportSections, type NatalReport } from "@/lib/astrology/natal-report";

export function CompleteNatalReport({ chart, report, language, question }: {
  chart: OpenAIChartJson; report: NatalReport; language: "zh" | "en"; question: string;
}) {
  const [downloading, setDownloading] = useState(false);
  const [failed, setFailed] = useState(false);
  const zh = language === "zh";
  const graphs = natalChartGraphics(chart, language);
  async function download() {
    setDownloading(true);
    setFailed(false);
    try {
      const { downloadNatalReport } = await import("@/lib/astrology/download-natal-report");
      await downloadNatalReport(report, chart, language, question);
    } catch {
      setFailed(true);
    } finally {
      setDownloading(false);
    }
  }

  return (
    <section className="min-w-0 space-y-4 rounded-2xl border border-[var(--border)] bg-[var(--card-soft)] p-4 sm:p-6" aria-labelledby="complete-natal-title">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3 id="complete-natal-title" className="flex items-center gap-2 text-base font-semibold"><Orbit size={19} aria-hidden />{natalReportLabels.title[language]}</h3>
        <Button type="button" onClick={() => void download()} disabled={downloading}>
          <Download size={16} className="mr-2" aria-hidden />
          {downloading ? (zh ? "正在生成 PDF…" : "Preparing PDF…") : (zh ? "下载完整 PDF" : "Download full PDF")}
        </Button>
      </div>
      {failed && <p role="alert">{zh ? "PDF 生成失败，请重试。" : "Could not generate the PDF. Please try again."}</p>}
      <details className="rounded-xl border border-[var(--border)] p-3 sm:p-4">
        <summary className="cursor-pointer font-semibold">{zh ? "展开完整星盘报告" : "Open the complete natal report"}</summary>
        <div className="mt-4 space-y-4">
          <div className="grid gap-3">
            {graphs.map(({ id, title, icon, values }) => {
              const max = Math.max(1, ...values.map(({ value }) => value));
              return (
                <figure key={id} className="min-w-0 rounded-xl border border-[var(--border)] p-3">
                  <figcaption className="mb-3 flex items-center gap-2 font-semibold"><BarChart3 size={17} aria-hidden /><span aria-hidden>{icon}</span>{title}</figcaption>
                  <dl className={id === "houses" ? "grid gap-x-4 gap-y-1 lg:grid-cols-2" : "space-y-1"}>
                    {values.map(({ label, value }) => (
                      <div key={label} className="grid grid-cols-[minmax(4.5rem,auto)_minmax(0,1fr)_2ch] items-center gap-2 text-xs">
                        <dt>{label}</dt>
                        <dd aria-hidden className="h-2 overflow-hidden rounded-full bg-[var(--bg-soft)]">
                          <span className="block h-full rounded-full bg-gradient-to-r from-[#a977b6] to-[#edbe78]" style={{ width: `${100 * value / max}%` }} />
                        </dd>
                        <dd className="text-right tabular-nums">{value}</dd>
                      </div>
                    ))}
                  </dl>
                </figure>
              );
            })}
          </div>
          {natalReportSections(report, chart, language).filter(({ entries }) => entries.length).map(({ title, icon, entries }) => (
            <details key={title} className="rounded-lg border border-[var(--border)] p-3">
              <summary className="cursor-pointer font-semibold"><span aria-hidden className="mx-2 text-[var(--primary)]">{icon}</span>{title}</summary>
              <div className="mt-4 space-y-4">
                {entries.map((entry, index) => (
                  <section key={index} className="space-y-1">
                    {entry.title && <h4 className="flex items-center gap-2 font-semibold"><Sparkles size={14} aria-hidden />{entry.title}</h4>}
                    <p className="whitespace-pre-wrap text-sm leading-7 [overflow-wrap:anywhere]">{entry.text}</p>
                  </section>
                ))}
              </div>
            </details>
          ))}
        </div>
      </details>
    </section>
  );
}
