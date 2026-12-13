"use client";

import Image from "next/image";
import { siteImage, siteImages, type SiteImageName } from "@/lib/site-images";
import Link from "next/link";
import { useRef, useState, type ReactNode } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight, BookHeart, Sparkles } from "lucide-react";
import { Button, ButtonLink } from "@/components/ui/button";
import { LanguageToggle } from "@/components/site/preference-controls";
import { usePreferences } from "@/components/site/preferences-provider";
import { hierophantTitle, loveDoors, relationshipStages, type LoveQuestion } from "../lib/hierophant";
import { HierophantAnalyticsConsent, recordLoveSpreadOpen } from "./hierophant-analytics";

const prompts = [
  { zh: "你和心里那个人，目前处于什么阶段？", en: "Where do things stand with the person on your mind?" },
  { zh: "此刻，你最想弄清楚哪件事？", en: "What would you most like to understand right now?" },
  { zh: "关于这件事，你现在最需要哪一种帮助？", en: "What kind of help would you most like with this?" },
];

function doorImage(door: string) {
  const name = `love-door-${door}` as SiteImageName;
  const { width, height } = siteImages[name];
  return { src: siteImage(name), width, height };
}

export function HierophantExperience({ daily, analyticsEnabled, children }: { daily: LoveQuestion; analyticsEnabled: boolean; children?: ReactNode }) {
  const { t } = usePreferences();
  const reducedMotion = useReducedMotion();
  const [step, setStep] = useState<number | null>(null);
  const [stage, setStage] = useState(0);
  const [intent, setIntent] = useState(0);
  const [help, setHelp] = useState(0);
  const [openDoor, setOpenDoor] = useState<number | null>(null);
  const flow = useRef<HTMLElement>(null);
  const doors = useRef<HTMLElement>(null);
  const selected = loveDoors[intent];
  const current = openDoor === null ? null : loveDoors[openDoor];
  const recommendation = selected.questions.find((question) => question.id === selected.help[help].questionId);
  const options = step === 0 ? relationshipStages : step === 1 ? loveDoors.map((door) => door.intent) : selected.help;

  function focusSection(section: HTMLElement | null) {
    requestAnimationFrame(() => section?.focus());
  }

  function begin() {
    setStep(0);
    focusSection(flow.current);
  }

  function explore(index: number | null = null) {
    setOpenDoor(index);
    setStep(null);
    focusSection(doors.current);
  }

  function choose(index: number) {
    if (step === 0) setStage(index);
    if (step === 1) setIntent(index);
    if (step === 2) setHelp(index);
    if (step !== null) setStep(step + 1);
    focusSection(flow.current);
  }

  function recordOpen(questionId: string) {
    if (analyticsEnabled) recordLoveSpreadOpen(questionId);
  }

  return (
    <div className="mx-auto max-w-6xl space-y-10 py-8 sm:space-y-14 sm:py-12">
      <header className="relative overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--card)] px-5 py-12 text-center sm:px-10 sm:py-16">
        <div className="absolute right-4 top-4"><LanguageToggle /></div>
        <h1 className="mx-auto max-w-4xl text-3xl font-semibold leading-tight text-[var(--heading)] sm:text-5xl">{t(hierophantTitle)}</h1>
        <p className="mx-auto mt-5 max-w-2xl text-lg font-semibold leading-8 text-[var(--primary)]">
          {t({ zh: "121道问题，121面镜子，一场关于爱情与自我的探索。", en: "121 questions, 121 mirrors, and a chance to explore love and yourself." })}
        </p>
        <div className="mx-auto mt-6 max-w-2xl space-y-4 leading-8 text-[var(--text-soft)]">
          <p className="text-left">{t({
            zh: "你想知道他爱不爱你，想知道他会不会回来，也想知道这段感情是否还有未来。可是，你有没有问过自己：为什么你总是在爱情里等待一个答案？",
            en: "You want to know whether they love you, whether they will come back, and whether this relationship still has a future. But have you ever asked yourself why you are always waiting for an answer in love?",
          })}</p>
          <p className="text-left">{t({
            zh: "教皇为你准备了121道爱情问题，每一道问题都是一面照见内心的镜子。在这里，你可以询问爱情，也可以借由塔罗的象征，探索关系中的困惑、期待、欲望与真实需求。",
            en: "The Hierophant has prepared 121 questions about love, each a mirror that lets you look within. Ask about love and use the symbols of tarot to explore uncertainty, expectations, desires, and what you truly need in a relationship.",
          })}</p>
          <p className="text-left">{t({
            zh: "教皇不审判你的爱情，他只问你是否真正看清了自己。你以为自己在寻找他的答案，其实，你正在寻找自己。",
            en: "The Hierophant passes no judgment on your love. He asks whether you have truly seen yourself. You may think you are looking for their answer, but you are looking for yourself.",
          })}</p>
          <p className="font-semibold text-[var(--heading)]">{t({ zh: "你渴望看清爱情，但你敢看清自己吗？", en: "You long to see love clearly, but do you dare to see yourself clearly?" })}</p>
        </div>
        <h2 className="mt-7 text-xl font-semibold">{t({ zh: "此刻，你想从哪里看清爱情？", en: "Where would you like to begin exploring love?" })}</h2>
        <p lang="en" className="mt-3 text-sm font-semibold tracking-widest text-[var(--primary)]">STELLARNESTS · THE HIEROPHANT'S 121 QUESTIONS OF LOVE</p>
        <div className="mt-5 flex flex-wrap justify-center gap-3">
          <Button onClick={begin}><Sparkles className="mr-2 size-4" aria-hidden="true" />{t({ zh: "请教皇帮我选", en: "Ask the Hierophant to choose" })}</Button>
          <Button variant="secondary" onClick={() => explore()}>{t({ zh: "自由探索 11 扇门", en: "Explore the 11 doors" })}</Button>
        </div>
      </header>

      <section ref={flow} tabIndex={-1} className="scroll-mt-24 focus:outline-none" aria-label={t({ zh: "教皇审问", en: "The Hierophant’s questions" })}>
        {step !== null && (
          <motion.div key={step} initial={{ opacity: reducedMotion ? 1 : 0, y: reducedMotion ? 0 : 8 }} animate={{ opacity: 1, y: 0 }}
            className="space-y-5 rounded-2xl border border-[var(--border)] bg-[var(--card)] p-5 sm:p-8">
            {step < prompts.length ? (
              <>
                <p className="text-sm text-[var(--primary)]">{t({ zh: `第 ${step + 1} 问 / 3`, en: `Question ${step + 1} of 3` })}</p>
                <h2 className="text-2xl font-semibold text-[var(--heading)]">{t(prompts[step])}</h2>
                {step === 0 && <p className="text-[var(--text-soft)]">{t({ zh: "回答三个小问题，让教皇为你推荐一扇门。", en: "Answer three short questions to find a door to explore." })}</p>}
                <ul className="grid gap-3 sm:grid-cols-2">
                  {options.map((option, index) => (
                    <li key={option.en}>
                      <button type="button" onClick={() => choose(index)}
                        className="flex h-full min-h-14 w-full items-center gap-3 rounded-lg border border-[var(--border)] p-3 text-left hover:border-[var(--primary)] hover:bg-[var(--bg-soft)]">
                        {step === 1 && (
                          <Image {...doorImage(loveDoors[index].id)} alt="" className="h-10 w-auto shrink-0 rounded object-contain" />
                        )}
                        {t(option)}
                      </button>
                    </li>
                  ))}
                </ul>
                <div className="flex flex-wrap gap-3">
                  {step > 0 && <Button variant="secondary" onClick={() => { setStep(step - 1); focusSection(flow.current); }}>{t({ zh: "上一步", en: "Back" })}</Button>}
                  <Button variant="secondary" onClick={() => explore()}>{t({ zh: "跳过，自由选门", en: "Skip and explore the doors" })}</Button>
                </div>
              </>
            ) : recommendation && (
              <>
                <h2 className="text-2xl font-semibold text-[var(--heading)]">{t({ zh: `教皇邀请你打开「${selected.title.zh}」`, en: `The Hierophant invites you to open the ${selected.title.en}` })}</h2>
                <p className="text-sm text-[var(--text-soft)]">
                  {t({ zh: `你的关系阶段：${relationshipStages[stage].zh}。你希望${selected.help[help].zh.replace(/^我想/, "")}，所以推荐了本门中最贴近这个方向的一题。`, en: `Your situation: ${relationshipStages[stage].en} You want to ${selected.help[help].en.charAt(0).toLowerCase() + selected.help[help].en.slice(1)}. This question gives you a place to start.` })}
                </p>
                <p className="border-l-2 border-[var(--primary)] pl-4 text-xl font-semibold">{t(recommendation.title)}</p>
                <div className="flex flex-wrap gap-3">
                  <ButtonLink href={recommendation.href} onClick={() => recordOpen(recommendation.id)}>{t({ zh: "选择这个问题，进入牌阵", en: "Open this spread" })}</ButtonLink>
                  <Button variant="secondary" onClick={() => explore(intent)}>{t({ zh: "查看本门全部 11 题", en: "View all 11 questions" })}</Button>
                  <Button variant="secondary" onClick={begin}>{t({ zh: "重新选择", en: "Start again" })}</Button>
                  <Button variant="secondary" onClick={() => explore()}>{t({ zh: "自由探索 11 扇门", en: "Explore all 11 doors" })}</Button>
                </div>
              </>
            )}
          </motion.div>
        )}
      </section>

      <section ref={doors} tabIndex={-1} className="scroll-mt-24 space-y-5 focus:outline-none" aria-labelledby="love-doors-title">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 id="love-doors-title" className="text-2xl font-semibold text-[var(--heading)]">{t(current?.title ?? { zh: "11 扇爱情之门", en: "The 11 doors of love" })}</h2>
          {current && <Button variant="secondary" onClick={() => explore()}>{t({ zh: "返回全部 11 扇门", en: "Back to all 11 doors" })}</Button>}
        </div>
        {current ? (
          <>
            <p className="text-sm text-[var(--text-soft)]">{t({ zh: "游客可浏览和翻牌。AI 解读需登录，优先使用可用次数；用 STARS 前会请你确认金额。", en: "Guests can browse and reveal cards. Sign in for AI readings. Available credits are used first, and STARS payments require confirmation." })}</p>
            <ol className="grid gap-3 sm:grid-cols-2">
              {current.questions.filter((question) => question.visible).map((question) => (
                <li key={question.id} className="rounded-lg border border-[var(--border)] bg-[var(--card)] p-4">
                  <Link href={question.href} prefetch={false} onClick={() => recordOpen(question.id)} className="group flex items-start gap-3 hover:text-[var(--primary)]">
                    <span className="text-[var(--primary)]">{question.number}</span>
                    <span className="flex-1 font-medium">{t(question.title)}</span>
                    <ArrowRight className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
                  </Link>
                  <div className="mt-3 text-sm text-[var(--text-soft)]">
                    <span>{t({ zh: `${question.cards} 张牌`, en: `${question.cards} cards` })} · {question.priceStars} STARS</span>
                  </div>
                </li>
              ))}
            </ol>
          </>
        ) : (
          <ul className="mx-auto grid max-w-[840px] grid-cols-2 gap-4 sm:grid-cols-3 sm:gap-8 lg:gap-x-16 lg:gap-y-10">
            {loveDoors.map((door, index) => (
              <li key={door.id} className="mx-auto w-full max-w-[224px]">
                <button type="button" onClick={() => explore(index)} className="flex h-full w-full flex-col overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--card)] text-left hover:border-[var(--primary)]">
                  <Image {...doorImage(door.id)} alt=""
                    sizes="(min-width: 800px) 224px, (min-width: 640px) 29vw, (min-width: 500px) 224px, 45vw"
                    className="block h-auto w-full" />
                  <span className="w-full p-3 font-semibold text-[var(--heading)]">{t(door.title)}</span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-3 rounded-xl border border-[var(--border)] bg-[var(--card)] p-5">
          <h2 className="text-xl font-semibold">{t({ zh: "每日教皇一问", en: "The Hierophant’s daily question" })}</h2>
          <p className="leading-7 text-[var(--text-soft)]">{t(daily.title)}</p>
          <ButtonLink href={daily.href} variant="secondary" onClick={() => recordOpen(daily.id)}>{t({ zh: "探索今日问题", en: "Explore today’s question" })}</ButtonLink>
        </div>
        <div className="space-y-3 rounded-xl border border-[var(--border)] bg-[var(--card)] p-5">
          <h2 className="flex items-center gap-2 text-xl font-semibold"><BookHeart className="size-5" aria-hidden="true" />{t({ zh: "我的 121 面爱情之镜", en: "My 121 Mirrors of Love" })}</h2>
          <p className="leading-7 text-[var(--text-soft)]">{t({ zh: "每一次探索，都可以成为更了解自己的一次机会。", en: "Each question is an opportunity to understand yourself a little better." })}</p>
          <ButtonLink href="/account#love-mirrors" variant="secondary">{t({ zh: "打开我的爱情之镜", en: "Open my love mirrors" })}</ButtonLink>
        </div>
      </section>
      {children}
      {analyticsEnabled && <HierophantAnalyticsConsent />}
    </div>
  );
}
