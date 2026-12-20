"use client";

import { useState, type FormEvent } from "react";
import dynamic from "next/dynamic";
import { Button, ButtonLink } from "@/components/ui/button";
import { StellarReading } from "@/features/stellar-garden/report";
import { PlantSeed } from "@/features/stellar-garden/plant-seed";
import { usePreferences } from "@/components/site/preferences-provider";
import { interpretAstrologyDice, rollAstrologyDice } from "./actions";
import { derivedHouse, diceFaces, planets, signs, symbolicSign, type DiceValues } from "./knowledge";
import type { DiceRecord, DiceResult } from "./records";

const DieScene = dynamic(() => import("./die-scene").then(({ DieScene }) => DieScene), {
  ssr: false,
  loading: () => <div className="mx-auto aspect-[5/2] max-w-xl" aria-hidden />,
});

const statusCopy = {
  "sign-in": { zh: "请先登录。", en: "Please sign in first." },
  limit: { zh: "今天的 3 次成功解读已用完。", en: "You’ve used today’s three successful readings." },
  busy: { zh: "已有解读正在生成，请稍后重试。", en: "A reading is already in progress. Try again shortly." },
  missing: { zh: "这次掷骰已失效，请重新掷骰。", en: "This roll has expired. Roll the dice again." },
  invalid: { zh: "请输入 1–500 字的问题，并确认转宫选项。", en: "Enter a question of 1–500 characters and check the derived-house options." },
  unavailable: { zh: "占星骰子暂不可用，请稍后重试。", en: "Astrology Dice is temporarily unavailable." },
  failed: { zh: "解读未完成。本次不计入额度，可以用原骰子重试。", en: "The reading did not complete. It did not use your allowance. Retry with the same roll." },
  empty: { zh: "", en: "" },
  ok: { zh: "", en: "" },
};

const dignityLabels: Record<string, { zh: string; en: string }> = {
  DOMICILE: { zh: "入庙", en: "Domicile" }, EXALTATION: { zh: "擢升", en: "Exaltation" },
  DETRIMENT: { zh: "失势", en: "Detriment" }, FALL: { zh: "落陷", en: "Fall" },
  NONE: { zh: "无四项状态", en: "None of the four states" }, NOT_APPLICABLE: { zh: "不适用七曜规则", en: "Not applicable to traditional seven" },
};

export default function DiceExperience({ signedIn, initial, dignity, planted }: {
  signedIn: boolean;
  initial: DiceResult;
  dignity: Record<string, string[]>;
  planted: Record<string, string>;
}) {
  const { t, language } = usePreferences();
  const [row, setRow] = useState<DiceRecord | undefined>(initial.row);
  const [question, setQuestion] = useState(initial.row?.question ?? "");
  const [remaining, setRemaining] = useState(initial.remaining);
  const [status, setStatus] = useState<DiceResult["status"]>(initial.status);
  const [busy, setBusy] = useState<"roll" | "read" | null>(null);
  const [base, setBase] = useState(initial.row?.base_house ?? 0);
  const [target, setTarget] = useState(initial.row?.target_house ?? 0);

  const values: DiceValues = row ? [row.planet, row.sign, row.house] : [1, 1, 1];
  const { planet, sign, house } = diceFaces(values);
  const sameQuestion = row?.question === question.trim();
  const localName = (value: { name_cn: string; name_en: string }) => language === "zh" ? value.name_cn : value.name_en;
  const symbolKey = `${planet.id}_${sign.id}`;
  const details = [
    { label: t({ zh: "星体", en: "Planet" }), name: localName(planet), meaning: language === "zh" ? planet.core_cn : planet.core_en },
    { label: t({ zh: "星座", en: "Sign" }), name: localName(sign), meaning: language === "zh" ? sign.style_cn : sign.style_en },
    { label: t({ zh: "宫位", en: "House" }), name: t({ zh: `第 ${house.number} 宫 · ${house.name_cn}`, en: `House ${house.number} · ${house.name_en}` }), meaning: language === "zh" ? house.domain_cn : house.domain_en },
  ];
  const houseOptions = Array.from({ length: 12 }, (_, index) => index + 1);
  const visibleResult = signedIn && sameQuestion && busy !== "roll" ? row : undefined;
  const finished = row?.state === "ready";
  const waiting = t({ zh: "待掷骰", en: "Awaiting roll" });

  function apply(result: DiceResult) {
    setStatus(result.status);
    if (result.row) setRow(result.row);
    if (result.remaining !== undefined) setRemaining(result.remaining);
  }

  async function roll(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy || !question.trim()) return;
    setBusy("roll");
    setStatus("ok");
    const started = Date.now();
    try {
      const result = await rollAstrologyDice(question, language);
      if (result.status === "ok" && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        await new Promise((resolve) => window.setTimeout(resolve, Math.max(0, 760 - (Date.now() - started))));
      }
      apply(result);
      if (result.row) { setBase(0); setTarget(0); }
    } catch {
      setStatus("unavailable");
    } finally {
      setBusy(null);
    }
  }

  async function interpret() {
    if (!row || !sameQuestion || busy || finished) return;
    setBusy("read");
    setStatus("ok");
    try {
      const result = await interpretAstrologyDice(row.id, base || undefined, target || undefined);
      if (result.status === "missing") setRow(undefined);
      apply(result);
    } catch {
      setStatus("failed");
    } finally {
      setBusy(null);
    }
  }

  return (
    <section id="astrology-dice" className="scroll-mt-24 overflow-hidden rounded-3xl border border-[#b8915d]/45 bg-[#281c37] p-5 text-[#f7e6cf] sm:p-9" aria-labelledby="astrology-dice-title">
      <header className="text-center">
        <h1 id="astrology-dice-title" className="text-3xl font-semibold !text-[#edc891] sm:text-4xl">{t({ zh: "占星骰子", en: "Astrology Dice" })}</h1>
        <p className="mt-3 !text-[#f7e6cf]">{t({ zh: "带着一个问题，掷出星体、星座和宫位。", en: "Bring a question and roll a planet, a sign and a house." })}</p>
      </header>
      <DieScene values={values} rolling={busy === "roll"} />
      {!signedIn ? (
        <div className="text-center">
          <ButtonLink href="/login?next=%2Fapple-tree%23astrology-dice"
            className="bg-[#e7c49b] text-[#30203f]">{t({ zh: "登录后掷骰", en: "Sign in to roll" })}</ButtonLink>
          {status === "unavailable" && <p role="status" className="mt-3">{t(statusCopy.unavailable)}</p>}
        </div>
      ) : (
        <div className="mx-auto max-w-3xl space-y-6">
          <form onSubmit={roll} className="grid gap-3">
            <label htmlFor="dice-question" className="font-semibold">{t({ zh: "你想问什么？", en: "What would you like to ask?" })}</label>
            <textarea id="dice-question" value={question} onChange={(event) => setQuestion(event.target.value)}
              required maxLength={500} rows={3} disabled={Boolean(busy)}
              className="w-full rounded-lg border border-[#b8915d]/60 bg-[#1b1228] p-3 text-[#fff0db]" />
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-sm text-[#e1cdb8]">{remaining === undefined
                ? t({ zh: "每日可完成 3 次 AI 解读", en: "Three successful AI readings per day" })
                : t({ zh: `今日剩余 ${remaining} / 3 次 AI 解读`, en: `${remaining} of 3 AI readings remaining today` })}</p>
              <Button type="submit" disabled={Boolean(busy) || !question.trim()} className="bg-[#e7c49b] text-[#30203f]">
                {busy === "roll" ? t({ zh: "掷骰中…", en: "Rolling…" }) : row && !finished ? t({ zh: "重新掷骰", en: "Roll again" }) : t({ zh: "掷骰", en: "Roll the dice" })}
              </Button>
            </div>
          </form>

        </div>
      )}
      <div className="mx-auto mt-8 max-w-3xl space-y-4">
        <h2 className="text-xl font-semibold !text-[#edc891]">{t({ zh: "掷骰结果", en: "Dice results" })}</h2>
        <dl className="grid gap-3 sm:grid-cols-3">
          {details.map(({ label, name, meaning }) => (
            <div key={label} className="rounded-xl border border-[#b8915d]/40 bg-[#342446] p-4">
              <dt className="text-sm text-[#ead0ac]">{label}</dt>
              <dd className="mt-1 font-semibold">{visibleResult ? name : waiting}</dd>
              {visibleResult && <dd className="mt-1 text-sm text-[#f7e6cf]">{meaning}</dd>}
            </div>
          ))}
        </dl>
        <details open className="rounded-xl border border-[#b8915d]/40 p-4">
          <summary className="cursor-pointer font-semibold">{t({ zh: "进阶占星规则", en: "Advanced astrology rules" })}</summary>
          <dl className="mt-3 grid gap-2 text-sm sm:grid-cols-3">
            <div><dt>{t({ zh: "定位星", en: "Dispositor" })}</dt><dd>{visibleResult ? localName(planets.find(({ id }) => id === sign.traditional_ruler_id) ?? planet) : waiting}</dd></div>
            <div><dt>{t({ zh: "尊贵状态", en: "Dignity" })}</dt><dd>{visibleResult ? dignity[symbolKey]?.map((state) => dignityLabels[state] ? t(dignityLabels[state]) : state).join(" · ") : waiting}</dd></div>
            <div><dt>{t({ zh: "象征上升", en: "Symbolic ascendant" })}</dt><dd>{visibleResult ? localName(signs[symbolicSign(sign.number, house.number) - 1]) : waiting}</dd></div>
          </dl>
          {!finished && (
            <div className="mt-4 flex flex-wrap gap-3">
              {[
                { label: t({ zh: "转宫起点", en: "Base house" }), value: base, change: setBase },
                { label: t({ zh: "相对宫位", en: "Relative house" }), value: target, change: setTarget },
              ].map(({ label, value, change }) => (
                <label key={label} className="grid gap-1 text-sm">{label}
                  <select className="rounded-md border border-[#b8915d] bg-[#1b1228] p-2" value={value} disabled={!visibleResult || Boolean(busy)} onChange={(event) => change(Number(event.target.value))}>
                    <option value={0}>{t({ zh: "可选", en: "Optional" })}</option>
                    {houseOptions.map((number) => <option key={number} value={number}>{number}</option>)}
                  </select>
                </label>
              ))}
            </div>
          )}
          {visibleResult && (finished ? visibleResult.base_house && visibleResult.target_house : base && target) ? (
            <p className="mt-3 text-sm">{t({
              zh: `转宫结果为第 ${derivedHouse(finished ? visibleResult.base_house! : base, finished ? visibleResult.target_house! : target)} 宫。`,
              en: `Derived house: ${derivedHouse(finished ? visibleResult.base_house! : base, finished ? visibleResult.target_house! : target)}.`,
            })}</p>
          ) : null}
        </details>
        <section aria-labelledby="dice-reading-title" className="space-y-3 rounded-xl border border-[#b8915d]/40 bg-[#342446] p-5">
          <h2 id="dice-reading-title" className="text-xl font-semibold !text-[#edc891]">{t({ zh: "AI 解读", en: "AI reading" })}</h2>
          {visibleResult?.report ? (
            <>
              <StellarReading value={visibleResult.report} />
              <PlantSeed key={visibleResult.id} rollId={visibleResult.id} report={visibleResult.report} plantedId={planted[visibleResult.id]} />
              <ButtonLink href="/account#astrology-dice-history" variant="secondary" className="border-[#edc891] text-[#edc891]">
                {t({ zh: "已保存 · 查看我的星巢", en: "Saved · View my account" })}
              </ButtonLink>
            </>
          ) : (
            <>
              {!visibleResult && <p className="text-sm text-[#e1cdb8]">{t({ zh: "掷骰后可生成解读。", en: "Roll the dice to unlock your reading." })}</p>}
              <Button type="button" onClick={() => void interpret()} disabled={!visibleResult || Boolean(busy) || Boolean(base) !== Boolean(target)}
                className="bg-[#e7c49b] text-[#30203f]">{busy === "read" ? t({ zh: "AI 解读中…", en: "Preparing your reading…" }) : t({ zh: "AI 解读", en: "AI reading" })}</Button>
            </>
          )}
        </section>
        {signedIn && <p role="status" aria-live="polite" className="empty:hidden">{t(statusCopy[status])}</p>}
        {signedIn && (
          <p className="text-xs text-[#e1cdb8]">{t({ zh: "占星骰子用于象征性自我探索。点击 AI 解读会将问题和对应的骰子资料发给 OpenAI。", en: "Astrology Dice is for symbolic self-reflection. AI reading sends your question and the matching dice information to OpenAI." })}</p>
        )}
      </div>
    </section>
  );
}
