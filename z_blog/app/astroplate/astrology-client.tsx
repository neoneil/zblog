"use client";
import Image from "next/image";
import { Download, FileText } from "lucide-react";
import { ButtonLink } from "@/components/ui/button";
import { siteImage } from "@/lib/site-images";
import { readingFetch } from "@/features/billing/lib/reading-fetch";

import { useEffect, useMemo, useState, type ReactNode } from "react";

import type { AiAccessStatus } from "@/features/billing/lib/types";
import { usePreferences } from "@/components/site/preferences-provider";
import { astroCopy, astroConsultationZh } from "./copy";
import styles from "./astrology.module.css";
import { CompleteNatalReport } from "./complete-natal-report";
import type { NatalReport } from "@/lib/astrology/natal-report";
import { NatalWheelCN } from "./natal-wheel-cn-v3";
import { calculateNatalChart, DEFAULT_FORM, HOUSE_SYSTEM_ZH, ZODIAC_ZH, isRecord, validateBirthDate, type BirthForm, type ChartPointJson, type OpenAIChartJson } from "@/lib/astrology/natal-chart";

type CalculationState = {
  chartJson: OpenAIChartJson | null;
  error: string | null;
  isLoading: boolean;
};

type AstrologyClientProps = {
  accessStatus: AiAccessStatus;
};

type NominatimPlace = {
  category?: string;
  type?: string;
  lat?: string | number;
  lon?: string | number;
};

const DISPLAY_SUMMARY_KEYS = [
  "sun",
  "moon",
  "mercury",
  "venus",
  "mars",
  "jupiter",
  "saturn",
  "uranus",
  "neptune",
  "pluto",
  "ascendant",
  "midheaven",
] as const;

const POINT_SYMBOLS: Record<string, string> = {
  sun: "日",
  moon: "月",
  mercury: "水",
  venus: "金",
  mars: "火",
  jupiter: "木",
  saturn: "土",
  uranus: "天",
  neptune: "海",
  pluto: "冥",
  ascendant: "升",
  midheaven: "顶",
};

const INPUT_CLASS =
  "w-full rounded-2xl border border-[var(--border)] bg-[var(--card-soft)] px-4 py-3 text-sm text-[var(--text)] outline-none transition placeholder:text-[var(--text-faint)] focus:border-[var(--primary)] focus:ring-2 focus:ring-[var(--primary-soft)]";

export default function AstrologyPage({ accessStatus }: AstrologyClientProps) {
  const { t, language } = usePreferences();
  const tr = (value: string) => language === "zh" ? astroConsultationZh[value] ?? value : astroCopy[value] ?? value;
  const [mounted, setMounted] = useState(false);
  const [form, setForm] = useState(DEFAULT_FORM);
  const [birthDate, setBirthDate] = useState({
    year: String(DEFAULT_FORM.year), month: String(DEFAULT_FORM.month), day: String(DEFAULT_FORM.day),
  });
  const [dateError, setDateError] = useState<"required" | ReturnType<typeof validateBirthDate>>(null);
  const dateErrors = {
    required: { zh: "请填写完整的出生年月日。", en: "Enter your full date of birth." },
    year: { zh: "出生年须为 1 到今年之间的整数。", en: "Enter a birth year from 1 to the current year." },
    month: { zh: "出生月须为 1 到 12。", en: "Enter a birth month from 1 to 12." },
    day: { zh: "该月没有这一天，请检查日期和闰年。", en: "Enter a valid day for this month and year." },
    future: { zh: "出生日期不能晚于今天。", en: "The date of birth cannot be in the future." },
  };
  const [submittedForm, setSubmittedForm] = useState<BirthForm>(DEFAULT_FORM);
  const [calcState, setCalcState] = useState<CalculationState>({
    chartJson: null,
    error: null,
    isLoading: false,
  });

  const [cityQuery, setCityQuery] = useState("");
  const [geoLoading, setGeoLoading] = useState(false);
  const [geoError, setGeoError] = useState<string | null>(null);

  const [userQuestion, setUserQuestion] = useState("");
  const [reading, setReading] = useState("");
  const [fullReport, setFullReport] = useState<{
    chart: OpenAIChartJson; report: NatalReport; language: "zh" | "en"; question: string;
  } | null>(null);
  const [readingLoading, setReadingLoading] = useState(false);
  const [readingError, setReadingError] = useState<string | null>(null);
  const [dailyLimitReached, setDailyLimitReached] = useState(
    !accessStatus.isAdmin && !accessStatus.isPaid && accessStatus.remainingToday <= 0,
  );

  useEffect(() => {
    const timeoutId = window.setTimeout(() => setMounted(true), 0);

    return () => window.clearTimeout(timeoutId);
  }, []);

  useEffect(() => {
    if (!mounted) return;

    let cancelled = false;

    const run = async () => {
      setCalcState((prev) => ({
        ...prev,
        isLoading: true,
        error: null,
      }));

      try {
        const chartJson = await calculateNatalChart(submittedForm);

        if (!cancelled) {
          setCalcState({
            chartJson,
            error: null,
            isLoading: false,
          });
        }
      } catch (error) {
        if (!cancelled) {
          setCalcState({
            chartJson: null,
            error: error instanceof Error ? error.message : "生成星盘失败。",
            isLoading: false,
          });
        }
      }
    };

    run();

    return () => {
      cancelled = true;
    };
  }, [mounted, submittedForm]);

  const chartJson = calcState.chartJson;

  const summaryCards = useMemo(() => {
    if (!chartJson) return [];
    const allPoints = [...chartJson.planets, ...chartJson.angles];
    return DISPLAY_SUMMARY_KEYS.map((key) =>
      allPoints.find((item) => item.key === key),
    ).filter(Boolean) as ChartPointJson[];
  }, [chartJson]);

  async function handleLookupCity() {
    const query = cityQuery.trim();

    if (!query) {
      setGeoError("请输入城市名，例如：墨尔本 或 墨尔本, 澳大利亚");
      return;
    }

    setGeoLoading(true);
    setGeoError(null);

    try {
      const url =
        `https://nominatim.openstreetmap.org/search` +
        `?q=${encodeURIComponent(query)}` +
        `&format=jsonv2` +
        `&addressdetails=1` +
        `&limit=5` +
        `&accept-language=zh-CN,en`;

      const res = await fetch(url, {
        method: "GET",
        headers: {
          Accept: "application/json",
        },
      });

      if (!res.ok) {
        throw new Error("城市查询失败，请稍后再试。");
      }

      const data: unknown = await res.json();

      const places = Array.isArray(data)
        ? data.filter((item): item is NominatimPlace => isRecord(item))
        : [];

      if (places.length === 0) {
        throw new Error("没有找到匹配的城市，请换一个更完整的写法。");
      }

      const preferred =
        places.find(
          (item) =>
            item?.category === "place" &&
            typeof item.type === "string" &&
            [
              "city",
              "town",
              "village",
              "administrative",
              "suburb",
              "county",
            ].includes(item?.type),
        ) ?? places[0];

      const lat = Number(preferred.lat);
      const lon = Number(preferred.lon);

      if (!Number.isFinite(lat) || !Number.isFinite(lon)) {
        throw new Error("查询到了地点，但经纬度无效。");
      }

      setForm((prev) => ({
        ...prev,
        latitude: Number(lat.toFixed(6)),
        longitude: Number(lon.toFixed(6)),
      }));

      setGeoError(null);
    } catch (error) {
      setGeoError(error instanceof Error ? error.message : "城市查询失败。");
    } finally {
      setGeoLoading(false);
    }
  }

  async function handleGenerateReading() {
    if (!chartJson) {
      setReadingError("请先生成星盘。");
      return;
    }

    setReadingLoading(true);
    setReadingError(null);
    setReading("");
    setFullReport(null);

    try {
      const res = await readingFetch("/api/astroplate", {question:userQuestion,language,chartJson});

      const data = await res.json();

      if (!res.ok) {
        if (data?.code === "insufficient" || data?.code === "unpriced") {
          setDailyLimitReached(true);
        }

        throw new Error(data?.error || tr("AI 解读生成失败。"));
      }

      if (data?.report) setFullReport({ chart: chartJson, report: data.report, language, question: userQuestion.trim() });
      setReading(data?.report?.summary || data?.reading || tr("暂时没有生成解读。"));
      if (!accessStatus.isAdmin && (accessStatus.remainingReadings??0)<=1) {
        setDailyLimitReached(true);
      }
    } catch (error) {
      setReadingError(
        error instanceof Error ? error.message : tr("AI 解读生成失败。"),
      );
    } finally {
      setReadingLoading(false);
    }
  }

  const accessLabel = accessStatus.isAdmin
    ? null
    : dailyLimitReached
      ? t({zh:"暂无本命盘会员次数；积分价格待确认。",en:"No natal allowance available; STARS pricing is pending."})
      : t({zh:"将使用本命盘会员次数，报告生成失败不扣次数。",en:"Uses a natal membership allowance; failed reports are not charged."});

  return (
    <main className={`${styles.page} min-h-screen bg-[var(--card-soft)] px-4 py-5 text-[var(--primary)] sm:px-5 md:px-6 md:py-8 lg:px-8`}>
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute inset-0 bg-[var(--bg-soft)]" />
        <div className="absolute inset-0 opacity-70 [background-image:radial-gradient(var(--primary-soft)_0.8px,transparent_0.8px)] [background-size:34px_34px]" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_0%,transparent_62%,var(--bg)_100%)]" />
      </div>

      <div className="relative mx-auto max-w-[1600px]">
        <div className="mb-6 flex flex-col gap-4 lg:mb-8 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight text-[var(--text)] sm:text-3xl md:text-5xl">
              {t({ zh: "本命星图", en: "NATAL CHART" })}
            </h1>
            <p className="mt-3 max-w-2xl text-sm leading-6 text-[var(--primary)] md:text-base">
              {t({ zh: "探索核心星体、宫位与宇宙能量节奏，开启更清晰的自我认知之旅。", en: "Explore Your Key Planets, Houses, and Cosmic Rhythms — Discover a Clearer Path to Self-Understanding." })}
            </p>
            {accessLabel && <p className="mt-3 inline-flex rounded-full border border-[var(--border)] bg-[var(--card-soft)] px-3 py-1.5 text-xs font-medium text-[var(--primary)] shadow-[var(--shadow-sm)]">
              {accessLabel}
            </p>}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
          <section className="rounded-[28px] border border-[var(--border)] bg-[var(--bg-soft)] p-5 shadow-[var(--shadow-md)] md:p-6 xl:col-span-1">
            <div className="mb-5">
              <h2 className="text-[32px] font-semibold leading-none text-[var(--text)]">{tr("出生信息")}</h2>
              <p className="mt-3 text-sm text-[var(--primary)]">{tr("不知道经纬度的话，可以都填 0，不影响生成。")}</p>
            </div>

            <div className="grid gap-4">
              <Field label={tr("姓名")}>
                <input
                  className={INPUT_CLASS}
                  placeholder={tr("可留空")}
                  value={form.name}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, name: e.target.value }))
                  }
                />
              </Field>

              <div className="grid grid-cols-3 gap-2 sm:gap-4">
                {([
                  ["year", "出生年", 4],
                  ["month", "出生月", 2],
                  ["day", "出生日", 2],
                ] as const).map(([key, label, limit]) => (
                  <Field key={key} label={tr(label)}>
                    <input
                      className={`${INPUT_CLASS} min-w-0 px-2 sm:px-4`}
                      type="text"
                      inputMode="numeric"
                      maxLength={limit}
                      required
                      value={birthDate[key]}
                      aria-invalid={dateError === key || (dateError === "required" && !birthDate[key]) || dateError === "future"}
                      aria-describedby={dateError ? "astroplate-date-error" : undefined}
                      onChange={(event) => {
                        const value = event.target.value;
                        if (!/^\d*$/.test(value)) return;
                        setBirthDate((previous) => ({ ...previous, [key]: value }));
                        setDateError(null);
                      }}
                    />
                  </Field>
                ))}
              </div>
              {dateError && <p id="astroplate-date-error" role="alert" className="text-sm text-[var(--danger)]">{t(dateErrors[dateError])}</p>}

              <div className="grid grid-cols-2 gap-4">
                <Field label={tr("出生小时")}>
                  <input
                    className={INPUT_CLASS}
                    type="number"
                    min={0}
                    max={23}
                    value={form.hour}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        hour: Number(e.target.value),
                      }))
                    }
                  />
                </Field>

                <Field label={tr("出生分钟")}>
                  <input
                    className={INPUT_CLASS}
                    type="number"
                    min={0}
                    max={59}
                    value={form.minute}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        minute: Number(e.target.value),
                      }))
                    }
                  />
                </Field>
              </div>

              <div className="space-y-3">
                <Field label={tr("出生城市 / 城市, 国家")}>
                  <div className="flex items-stretch gap-3">
                    <input
                      className={`${INPUT_CLASS} min-w-0 flex-1`}
                      placeholder={tr("例如：悉尼, 澳大利亚")}
                      value={cityQuery}
                      onChange={(e) => setCityQuery(e.target.value)}
                    />
                    <button
                      type="button"
                      onClick={handleLookupCity}
                      disabled={geoLoading}
                      className="shrink-0 min-w-[116px] rounded-2xl border border-[var(--border)] bg-[var(--card-soft)] px-4 py-3 text-sm font-medium text-[var(--primary)] transition hover:border-[var(--border)] hover:bg-[var(--card-soft)] disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {geoLoading ? tr("查询中...") : tr("自动查询")}
                    </button>
                  </div>
                </Field>

                <div className="rounded-2xl border border-[var(--border)] bg-[var(--card-soft)] px-4 py-3 text-sm leading-7 text-[var(--primary)]">{tr("可以输入城市名自动填写经纬度。建议写成“城市, 国家”，例如 Melbourne, Australia，这样结果更稳定。")}</div>

                {geoError ? (
                  <div className="rounded-2xl border border-[var(--border)] bg-[var(--card-soft)] px-4 py-3 text-sm leading-7 text-[var(--primary)]">
                    {tr(geoError)}
                  </div>
                ) : null}
              </div>

              <div className="grid grid-cols-2 gap-4">
                <Field label={tr("纬度 Latitude")}>
                  <input
                    className={INPUT_CLASS}
                    type="number"
                    step="0.0001"
                    placeholder={tr("不知道可填 0")}
                    value={form.latitude}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        latitude: Number(e.target.value),
                      }))
                    }
                  />
                </Field>

                <Field label={tr("经度 Longitude")}>
                  <input
                    className={INPUT_CLASS}
                    type="number"
                    step="0.0001"
                    placeholder={tr("不知道可填 0")}
                    value={form.longitude}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        longitude: Number(e.target.value),
                      }))
                    }
                  />
                </Field>
              </div>

              <div className="rounded-2xl border border-[var(--border)] bg-[var(--card-soft)] px-4 py-3 text-sm leading-7 text-[var(--primary)]">{tr("提示：经纬度会影响上升 Ascendant、天顶 Midheaven、宫位 Houses 等结果。 如果用户不知道，也可以直接填 0，先生成可用版本。")}</div>

              <Field label={tr("宫位系统 House System")}>
                <select
                  className={INPUT_CLASS}
                  value={form.houseSystem}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      houseSystem: e.target.value as BirthForm["houseSystem"],
                    }))
                  }
                >
                  <option value="placidus">{tr("普拉西德制")}</option>
                  <option value="koch">{tr("柯赫制")}</option>
                  <option value="campanus">{tr("坎帕努斯制")}</option>
                  <option value="whole-sign">{tr("整宫制")}</option>
                  <option value="equal-house">{tr("等宫制")}</option>
                  <option value="regiomontanus">{tr("雷吉蒙塔努斯制 Regiomontanus")}</option>
                  <option value="topocentric">{tr("地平制")}</option>
                </select>
              </Field>

              <Field label={tr("黄道类型")}>
                <select
                  className={INPUT_CLASS}
                  value={form.zodiac}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      zodiac: e.target.value as BirthForm["zodiac"],
                    }))
                  }
                >
                  <option value="tropical">{tr("回归黄道")}</option>
                  <option value="sidereal">{tr("恒星黄道")}</option>
                </select>
              </Field>

              <button
                type="button"
                onClick={() => {
                  const date = { year: Number(birthDate.year), month: Number(birthDate.month), day: Number(birthDate.day) };
                  const error = Object.values(birthDate).some((value) => !value) ? "required" : validateBirthDate(date);
                  setDateError(error);
                  if (error) return;
                  setSubmittedForm({ ...form, ...date });
                  setReading("");
                  setFullReport(null);
                  setReadingError(null);
                }}
                className="mt-2 w-full rounded-2xl border border-[var(--border)] bg-[var(--bg-soft)] px-4 py-4 text-base font-semibold text-[var(--primary)] shadow-[var(--shadow-md)] transition hover:brightness-110"
              >
                {calcState.isLoading ? tr("生成中...") : tr("生成星盘 ✦")}
              </button>
            </div>
          </section>

          <section className="rounded-[28px] border border-[var(--border)] bg-[var(--bg-soft)] p-4 shadow-[var(--shadow-md)] md:p-6 xl:col-span-2">
            <div className="rounded-[24px] border border-[var(--border)] bg-[var(--bg-soft)] p-4 md:p-6">
              <div className="mb-4 flex items-center justify-between gap-3">
                <div>
                  <p className="text-sm font-medium text-[var(--primary)]">{tr("已生成的本命盘 Natal Chart")}</p>
                </div>
                <span className="rounded-xl border border-[var(--border)] bg-[var(--card-soft)] px-3 py-1.5 text-xs font-medium text-[var(--primary)]">
                  SVG
                </span>
              </div>

              <div className="relative overflow-hidden rounded-[28px] border border-[var(--border)] bg-[var(--bg-soft)] p-3">
                {chartJson ? (
                  <NatalWheelCN chartJson={chartJson} language={language} />
                ) : (
                  <div className="flex min-h-[720px] items-center justify-center rounded-[24px] border border-dashed border-[var(--border)] text-center text-[var(--primary)]">
                    <div>
                      <div className="mb-3 text-3xl text-[var(--primary)]">✦</div>
                      <p className="text-sm">{tr("生成后会在这里显示星盘")}</p>
                    </div>
                  </div>
                )}
              </div>

              {calcState.isLoading ? (
                <div className="mt-4 text-center text-sm text-[var(--primary)]">{tr("正在生成星盘...")}</div>
              ) : null}

              {calcState.error ? (
                <div className="mt-4 rounded-2xl border border-[var(--border)] bg-[var(--card-soft)] px-4 py-3 text-sm text-[var(--primary)]">
                  {language === "en" ? "Unable to calculate the chart. Check your birth details and try again." : calcState.error}
                </div>
              ) : null}

              <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-6">
                {summaryCards.map((item) => (
                  <SummaryCard key={item.key} item={item} />
                ))}
              </div>

              <div className="mt-4 rounded-[22px] border border-[var(--border)] bg-[var(--card-soft)] p-5">
                <h3 className="mb-3 text-[20px] font-semibold text-[var(--text)]">{tr("星盘信息概览")}</h3>

                <div className="space-y-3 text-sm leading-7 text-[var(--primary)]">
                  <InfoRow
                    label={tr("出生时间")}
                    value={`${submittedForm.year}-${String(submittedForm.month).padStart(2, "0")}-${String(
                      submittedForm.day,
                    ).padStart(
                      2,
                      "0",
                    )} ${String(submittedForm.hour).padStart(2, "0")}:${String(
                      submittedForm.minute,
                    ).padStart(2, "0")}`}
                  />
                  <InfoRow
                    label={tr("出生地点")}
                    value={language === "zh" ? `纬度 ${submittedForm.latitude}, 经度 ${submittedForm.longitude}` : `Latitude ${submittedForm.latitude}, Longitude ${submittedForm.longitude}`}
                  />
                  <InfoRow
                    label={tr("黄道类型")}
                    value={language === "zh" ? ZODIAC_ZH[submittedForm.zodiac] : submittedForm.zodiac}
                  />
                  <InfoRow
                    label={tr("宫位系统")}
                    value={language === "zh" ? HOUSE_SYSTEM_ZH[submittedForm.houseSystem] : submittedForm.houseSystem}
                  />
                  <p className="pt-2 text-[var(--primary)]">{tr("经纬度为 0 时，宫位、上升、天顶的精确性可能下降。")}</p>
                </div>
              </div>
            </div>
          </section>

          <section className="min-w-0 space-y-6 xl:col-span-3">
            <div className="rounded-[28px] border border-[var(--border)] bg-[var(--bg-soft)] p-5 shadow-[var(--shadow-md)] md:p-6">
              {/* <div className="mb-4 flex items-center justify-between gap-3">
                <div>
                  <p className="text-sm font-medium text-[var(--primary)]">
                    用户星盘核心数据
                  </p>
                  <h2 className="text-[36px] font-semibold leading-none text-[var(--text)]">
                    AI 输入
                  </h2>
                </div>

                <button
                  type="button"
                  onClick={async () => {
                    if (!chartJson) return;
                    await navigator.clipboard.writeText(
                      JSON.stringify(chartJson, null, 2),
                    );
                  }}
                  className="rounded-xl border border-[var(--border)] bg-[var(--card-soft)] px-3 py-2 text-xs font-medium text-[var(--primary)] transition hover:bg-[var(--card-soft)]"
                >
                  复制 JSON
                </button>
              </div> */}

              {/* <div className="mb-3 rounded-2xl border border-[var(--border)] bg-[var(--card-soft)] px-4 py-3 text-sm leading-7 text-[var(--primary)]">
                当前只保留：核心星体、上升 Ascendant、天顶 Midheaven、12
                宫头、主要相位。
              </div> */}

              {/* <pre className="max-h-[760px] overflow-auto rounded-2xl border border-[var(--border)] bg-[var(--card-soft)] p-4 text-xs leading-6 text-[var(--primary)]">
                {chartJson
                  ? JSON.stringify(chartJson, null, 2)
                  : "等待生成结果..."}
              </pre> */}
            </div>

            <div className="rounded-[28px] border border-[var(--border)] bg-[var(--bg-soft)] p-5 shadow-[var(--shadow-md)] md:p-6">
              <div className="mb-4 flex items-start justify-between gap-3">
                <div>
                  <h2 className="text-[34px] font-semibold leading-none text-[var(--text)]">{tr("星盘中文分析")}</h2>
                </div>
                <div className="text-2xl text-[var(--primary)]">✧</div>
              </div>

              <div className="space-y-3">
                <Field label={tr("你想问 AI 的问题（可选）")}>
                  <textarea
                    className={`${INPUT_CLASS} min-h-[90px] resize-y`}
                    placeholder={tr("例如：我的感情模式是什么？我的事业方向适合什么类型？不输入也可，由 AI 概括体验。")}
                    value={userQuestion}
                    onChange={(e) => setUserQuestion(e.target.value)}
                  />
                </Field>

                <button
                  type="button"
                  disabled={!chartJson || readingLoading || calcState.isLoading || dailyLimitReached}
                  onClick={handleGenerateReading}
                  className="w-full rounded-2xl border border-[var(--border)] bg-[var(--bg-soft)] px-4 py-4 text-base font-semibold text-[var(--primary)] shadow-[var(--shadow-md)] transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {readingLoading ? tr("AI 解读生成中...") : tr("AI 解读星盘 ✦")}
                </button>

                {!chartJson ? (
                  <div className="rounded-2xl border border-[var(--border)] bg-[var(--card-soft)] px-4 py-3 text-sm text-[var(--primary)]">{tr("请先生成星盘，然后点击上方按钮进行解读。")}</div>
                ) : null}

                {dailyLimitReached ? (
                  <div className="rounded-2xl border border-[var(--border)] bg-[var(--card-soft)] px-4 py-3 text-sm text-[var(--primary)]">{t({zh:"暂无可用会员次数，请前往星尘钱包。",en:"No membership allowance available. Visit your Stardust Wallet."})}</div>
                ) : null}

                {readingError ? (
                  <div className="rounded-2xl border border-[var(--border)] bg-[var(--card-soft)] px-4 py-3 text-sm text-[var(--primary)]">
                    {language === "en" ? "Unable to generate the reading. Please try again later." : readingError}
                  </div>
                ) : null}

                {(!readingError || reading) && (
                  <div className="rounded-2xl border border-[var(--border)] bg-[var(--card-soft)] p-4">
                    <div className="mb-3 flex items-center justify-between gap-3">
                      <h3 className="text-sm font-semibold text-[var(--text)]">{tr("解读结果")}</h3>
                      {reading ? (
                        <button
                          type="button"
                          onClick={async () => {
                            await navigator.clipboard.writeText(reading);
                          }}
                          className="rounded-xl border border-[var(--border)] bg-[var(--card-soft)] px-3 py-2 text-xs font-medium text-[var(--primary)] transition hover:bg-[var(--card-soft)]"
                        >{tr("复制解读")}</button>
                      ) : null}
                    </div>

                    <div className="max-h-[560px] overflow-auto rounded-2xl border border-[var(--border)] bg-[var(--card-soft)] p-4">
                      {readingLoading ? (
                        <p className="whitespace-pre-wrap text-sm leading-7 text-[var(--primary)]">{tr("正在生成解读，请稍等...")}</p>
                      ) : reading ? (
                        <div className="whitespace-pre-wrap text-sm leading-7 text-[var(--primary)]">
                          {reading}
                        </div>
                      ) : (
                        <p className="whitespace-pre-wrap text-sm leading-7 text-[var(--primary)]">{t({ zh: "点击上方 AI 解读按钮生成报告。", en: "Select AI reading above to generate your report." })}</p>
                      )}
                    </div>
                  </div>
                )}
                <aside className="grid min-w-0 items-start gap-4 rounded-2xl border border-[var(--border)] bg-[var(--card-soft)] p-4 sm:grid-cols-[6rem_minmax(0,1fr)] sm:p-5" aria-labelledby="natal-sample-title">
                  <a href="/api/astroplate/sample-report" target="_blank" rel="noreferrer" className="block w-24 overflow-hidden rounded-md border border-[var(--border)]"
                    aria-label={t({ zh: "查看大熊的星盘报告样本", en: "Open Daxiong’s natal report sample" })}>
                    <Image src={siteImage("daxiong-natal-sample")} width={380} height={538} sizes="96px" alt="" className="block h-auto w-full" />
                  </a>
                  <div className="min-w-0">
                    <h3 id="natal-sample-title" className="font-semibold">{t({ zh: "完整星盘报告样本 · 大熊", en: "Complete natal report sample · Daxiong" })}</h3>
                    <p className="mt-2 text-sm leading-6 text-[var(--text-soft)]">{t({
                      zh: "以虚构的悉尼出生资料生成。查看 24 页中文报告，了解完整解读包含哪些内容。",
                      en: "Explore the 24-page Chinese sample, created with fictional Sydney birth details.",
                    })}</p>
                    <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
                      <ButtonLink href="/api/astroplate/sample-report" target="_blank" rel="noreferrer" variant="primary" size="lg" className="min-h-[48px] max-w-full gap-2 whitespace-normal px-3 text-center sm:px-5">
                        <FileText size={20} aria-hidden />{t({ zh: "查看样本 PDF", en: "View sample PDF" })}
                      </ButtonLink>
                      <ButtonLink href="/api/astroplate/sample-report?download" variant="secondary" size="lg" className="min-h-[48px] max-w-full gap-2 whitespace-normal px-3 text-center sm:px-5">
                        <Download size={20} aria-hidden />{t({ zh: "下载样本", en: "Download sample" })}
                      </ButtonLink>
                    </div>
                  </div>
                </aside>
                {fullReport && <CompleteNatalReport {...fullReport} />}
              </div>
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="block">
      <span className="mb-2 block text-[12px] font-semibold uppercase tracking-[0.08em] text-[var(--primary)]">
        {label}
      </span>
      {children}
    </label>
  );
}

function SummaryCard({ item }: { item: ChartPointJson }) {
  const { language } = usePreferences();
  const symbol = language === "zh" ? POINT_SYMBOLS[item.key] ?? "✦" : ({
    sun: "Sun", moon: "Moon", mercury: "Mer", venus: "Ven", mars: "Mars",
    jupiter: "Jup", saturn: "Sat", uranus: "Ura", neptune: "Nep", pluto: "Plu",
    ascendant: "ASC", midheaven: "MC",
  } as Record<string, string>)[item.key] ?? item.label;

  return (
    <div className="rounded-[20px] border border-[var(--border)] bg-[var(--bg-soft)] p-4 text-center shadow-[var(--shadow-md)]">
      <div className={`${language === "zh" ? "text-[34px]" : "text-xl"} flex h-9 items-center justify-center font-bold leading-none text-[var(--primary)] drop-shadow-[var(--drop-shadow)]`}>
        {symbol}
      </div>
      <p className="mt-2 text-[14px] leading-5 text-[var(--text)]">
        {language === "zh" ? item.labelZh : item.label}
      </p>
      <p className="mt-2 text-[15px] font-medium text-[var(--primary)]">
        {language === "zh" ? item.signZh : item.sign}
      </p>
      <p className="text-[14px] text-[var(--primary)]">
        {item.signDegrees.toFixed(2)}°
      </p>
    </div>
  );
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <div className={`${styles.infoRow} flex flex-wrap gap-3`}>
      <div className="min-w-[76px] text-[var(--primary)]">{label}</div>
      <div className="text-[var(--primary)]">{value}</div>
    </div>
  );
}
