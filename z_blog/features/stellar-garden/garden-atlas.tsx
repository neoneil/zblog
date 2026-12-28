"use client";

import Image from "next/image";
import Link from "next/link";
import { useId, type CSSProperties } from "react";
import { Circle, Compass, Orbit } from "lucide-react";
import { ButtonLink } from "@/components/ui/button";
import { usePreferences } from "@/components/site/preferences-provider";
import { siteImage, siteImages, type SiteImageName } from "@/lib/site-images";
import { planets, signs } from "@/features/astrology-dice/knowledge";
import { philosophies, seedNames, stages } from "./model";
import styles from "./garden-atlas.module.css";

const houseNames = [
  ["自我", "Self"], ["资源", "Resources"], ["沟通", "Communication"], ["家庭", "Home"],
  ["创造", "Creativity"], ["日常", "Daily Life"], ["合作", "Partnership"], ["共享资源", "Shared Resources"],
  ["探索", "Exploration"], ["事业", "Career"], ["社群", "Community"], ["内在世界", "Inner World"],
] as const;

const instructions = [
  { icon: Orbit, title: { zh: "星体骰子：种下什么种子？", en: "Planet die · What seed will you plant?" }, text: { zh: "决定本次探索的核心能量与成长主题。", en: "It sets the central energy and growth theme of your exploration." } },
  { icon: Circle, title: { zh: "星座骰子：种子如何生长？", en: "Sign die · How will the seed grow?" }, text: { zh: "决定苹果的颜色、象征属性以及成长方式。", en: "It shapes the apple’s colour, symbolism and way of growing." } },
  { icon: Compass, title: { zh: "宫位骰子：种在哪一片土地？", en: "House die · Where will you plant it?" }, text: { zh: "决定需要探索的人生领域。", en: "It points to the area of life to explore." } },
];

const seedMeanings = [
  ["自信、生命力、认识自己", "Confidence, vitality and self-knowledge"],
  ["情绪、安全感、内在需求", "Emotions, safety and inner needs"],
  ["思考、学习、沟通", "Thinking, learning and communication"],
  ["爱情、审美、自我价值", "Love, aesthetics and self-worth"],
  ["行动、勇气、个人边界", "Action, courage and personal boundaries"],
  ["成长、信念、人生可能性", "Growth, beliefs and possibilities"],
  ["责任、耐心、成熟", "Responsibility, patience and maturity"],
  ["独立、创新、突破限制", "Independence, innovation and moving past limitations"],
  ["想象、灵感、理想与现实", "Imagination, inspiration, ideals and reality"],
  ["转化、权力、放下执念", "Transformation, power and letting go"],
  ["陌生经验、成长方向", "Unfamiliar experiences and direction for growth"],
  ["熟悉模式、经验、过去", "Familiar patterns, experience and the past"],
] as const;

const stageDescriptions = [
  ["完成一次占星骰子探索", "Complete one astrology dice reading"],
  ["阅读并保存自己的解读", "Read and save your interpretation"],
  ["回答第一个自我觉察问题", "Answer your first self-reflection question"],
  ["选择一个现实成长任务", "Choose a practical growth task"],
  ["记录行动后的真实感受", "Record how you felt after taking action"],
  ["完成阶段性自我反思", "Reflect on your progress at this stage"],
  ["总结这次探索带来的认识", "Summarise what you learned from this exploration"],
  ["生成永久收藏的个人星语卡", "Create a personal star message card to keep"],
] as const;

function radialPosition(index: number, radius: number) {
  const angle = index * Math.PI / 6 - Math.PI / 2;
  return { "--x": `${(50 + Math.cos(angle) * radius).toFixed(4)}%`, "--y": `${(50 + Math.sin(angle) * radius).toFixed(4)}%` } as CSSProperties;
}

function GardenArt({ name, className, sizes }: { name: SiteImageName; className?: string; sizes: string }) {
  const { width, height } = siteImages[name];
  return <Image src={siteImage(name)} alt="" width={width} height={height} sizes={sizes} className={className} />;
}

export function HouseAppleRing() {
  const { language, t } = usePreferences();
  return (
    <div className={styles.appleRing} aria-label={t({ zh: "围绕苹果树的十二宫", en: "The twelve houses around the apple tree" })}>
      <div className={styles.orbit} aria-hidden />
      <GardenArt name="garden-static-tree" className={styles.tree} sizes="(max-width: 640px) 60vw, 492px" />
      <ol className={styles.ringNodes}>
        {houseNames.map(([zh, en], index) => (
          <li key={en} style={radialPosition(index, 39)} className={styles.appleNode} data-house-apple={index + 1}>
            <Image src={`/api/site-images/garden-house-${String(index + 1).padStart(2, "0")}`} alt="" width={229} height={154}
              sizes="(max-width: 640px) 14vw, 105px" className={styles.houseApple} />
            <span>{language === "zh" ? zh : en}</span>
          </li>
        ))}
      </ol>
    </div>
  );
}

export function GardenAtlas() {
  const { language, t } = usePreferences();
  const zh = language === "zh";
  return (
    <div className="space-y-10 sm:space-y-14">
      <section className="space-y-4" aria-label={t({ zh: "使用说明", en: "How it works" })}>
        <h3 className={styles.heading}>{t({ zh: "使用说明", en: "How it works" })}</h3>
        <div className="flex flex-wrap items-center gap-3">
          <p>{t({ zh: "三颗占星骰子决定苹果树的三个属性，请点击", en: "Three astrology dice shape three aspects of your apple tree." })}</p>
          <ButtonLink href="/heart-dice" size="sm">{t({ zh: "心骰寻答案", en: "Heart Dice" })}</ButtonLink>
        </div>
        <div className="grid gap-3 sm:grid-cols-3">
          {instructions.map(({ icon: Icon, title, text }) => (
            <div key={title.en} className={styles.tile}>
              <Icon className={styles.accent} size={24} aria-hidden />
              <h4 className="mt-2 font-semibold">{t(title)}</h4>
              <p className="mt-2 text-sm leading-relaxed">{t(text)}</p>
            </div>
          ))}
        </div>
      </section>
      <section className="space-y-4">
        <h3 className={styles.heading}>{t({ zh: "12 种星体苹果种子", en: "Twelve planetary apple seeds" })}</h3>
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {planets.map((planet, index) => (
            <li key={planet.id} className={`${styles.tile} flex items-center gap-3 sm:gap-4`}>
              <GardenArt name={`garden-seed-${index + 1}` as SiteImageName} className="size-16 shrink-0 rounded-xl object-cover sm:size-[72px]" sizes="72px" />
              <div className="min-w-0">
                <h4 className="font-semibold">{zh ? planet.name_cn : planet.name_en} · {zh ? `${seedNames[index][0]}之果` : seedNames[index][1]}</h4>
                <p className="mt-1 text-xs text-[#edd0ed]">The Apple of {seedNames[index][1]}</p>
                <p className="mt-1 text-sm leading-relaxed">{seedMeanings[index][zh ? 0 : 1]}</p>
              </div>
            </li>
          ))}
        </ul>
      </section>
      <section className="space-y-4">
        <h3 className={styles.heading}>{t({ zh: "十二星座决定苹果的成长方式", en: "How the twelve signs shape growth" })}</h3>
        <ul className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-4">
          {signs.map((sign, index) => (
            <li key={sign.id}>
              <Link href={`/stella/horoscope/${sign.name_en.toLowerCase()}`}
                className={`${styles.tile} block h-full text-center focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2`}>
                <span className={styles.sign} aria-hidden>{sign.symbol}</span>
                <h4 className="mt-1 font-semibold">{zh ? sign.name_cn : sign.name_en}</h4>
                <p className="mt-1 text-sm">{philosophies[index][zh ? 0 : 1]}</p>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

export function HouseDial({ selected, onSelect }: { selected: number | null; onSelect: (house: number) => void }) {
  const id = useId();
  const { language, t } = usePreferences();
  const zh = language === "zh";
  return (
    <section className="space-y-5" aria-labelledby={id}>
      <h3 id={id} className={styles.heading}>{t({ zh: "十二宫位 · 十二座人生花园", en: "Twelve houses · Twelve gardens of life" })}</h3>
      <div className={styles.dial}>
        <span className={styles.dialHub} aria-hidden>✦</span>
        {houseNames.map(([cn, en], index) => (
          <button key={en} type="button" className={styles.dialNode} style={radialPosition(index, 36)}
            aria-pressed={selected === index + 1} aria-label={t({ zh: `第 ${index + 1} 宫 · ${cn}`, en: `House ${index + 1} · ${en}` })}
            onClick={() => onSelect(index + 1)}>
            <span>{index + 1}</span>
            <span>{zh ? cn : en}</span>
          </button>
        ))}
      </div>
    </section>
  );
}

export function GrowthTimeline({ stage }: { stage?: number }) {
  const { language, t } = usePreferences();
  return (
    <section className="space-y-4" aria-label={t({ zh: "苹果的八个成长阶段", en: "Eight stages of apple growth" })}>
      {stage === undefined && <h3 className={styles.heading}>{t({ zh: "苹果的八个成长阶段", en: "Eight stages of apple growth" })}</h3>}
      <ol className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {stages.map(([zh, en], index) => (
          <li key={en} aria-current={stage === index ? "step" : undefined} className={`${styles.tile} ${styles.stage}`}>
            <GardenArt name={`garden-stage-${index + 1}` as SiteImageName} className="size-16 shrink-0 rounded-xl object-cover" sizes="64px" />
            <div className="min-w-0">
              <h4 className="font-semibold"><span className={styles.accent}>{String(index + 1).padStart(2, "0")}</span> · {language === "zh" ? zh : en}</h4>
              <p className="mt-1 text-sm leading-relaxed">{stageDescriptions[index][language === "zh" ? 0 : 1]}</p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
