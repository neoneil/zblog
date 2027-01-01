"use client";

import { SiteBanner } from "@/components/site/site-banner";
import Image from "next/image";
import { siteImage } from "@/lib/site-images";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { usePreferences } from "@/components/site/preferences-provider";
import { ExploreShell } from "./explore-shared";
import { celestialEntries, celestialSectionCopy } from "../lib/celestial-entries";
import { stellaHref, stellaTools, type Copy } from "../lib/explore-config";
import styles from "./stella-tools-overview.module.css";

const toolDescriptions = {
  "": { zh: "输入出生日期、时间和地点，生成个人本命星盘。", en: "Enter your birth date, time and place to create your natal chart." },
  compatibility: { zh: "比较两个人的星座，探索相处时的共鸣与差异。", en: "Compare two zodiac signs and explore where they connect and differ." },
  "birth-chart": { zh: "认识星座、行星、宫位与相位，读懂本命星盘。", en: "Learn to read signs, planets, houses and aspects in a natal chart." },
  "todays-sky": { zh: "查看今日行星的位置、相位与主要星象。", en: "See today’s planetary positions, aspects and major sky events." },
  "moon-calendar": { zh: "按日查看月相与月亮所在的星座。", en: "Follow lunar phases and the Moon’s sign day by day." },
  retrograde: { zh: "查看各行星的逆行周期与关键日期。", en: "Track planetary retrograde periods and key dates." },
  "void-of-course-moon": { zh: "查找月亮空亡时段与下一次换座时间。", en: "Find void-of-course Moon periods and upcoming sign changes." },
  planets: { zh: "了解各行星落入不同星座时的象征与解读。", en: "Explore what each planet symbolises in different signs." },
  numerology: { zh: "用出生日期计算生命数字，阅读它的象征含义。", en: "Calculate your life path number and explore its symbolism." },
  birthday: { zh: "按生日查阅对应的性格主题与反思提示。", en: "Find personality themes and reflection prompts for your birthday." },
  eclipse: { zh: "查阅日食和月食的日期与类型。", en: "Look up solar and lunar eclipse dates and types." },
  zodiac: { zh: "了解十二星座的特质，以及太阳、月亮和上升星座。", en: "Explore the twelve signs and the roles of Sun, Moon and rising signs." },
  horoscope: { zh: "查看十二星座的每日、每月与年度运势。", en: "Browse daily, monthly and yearly horoscopes for the twelve signs." },
} satisfies Record<(typeof stellaTools)[number]["slug"], Copy>;

const updatedToolImages: Partial<Record<(typeof stellaTools)[number]["slug"], string>> = {
  "": siteImage("explorer-calculator"),
  "compatibility": siteImage("explorer-compatibility"),
  "birth-chart": siteImage("explorer-birth-chart"),
  "todays-sky": siteImage("explorer-todays-sky"),
  "moon-calendar": siteImage("explorer-moon-calendar"),
  "retrograde": siteImage("explorer-retrograde"),
  "void-of-course-moon": siteImage("explorer-void-of-course-moon"),
  "planets": siteImage("explorer-planets"),
  "numerology": siteImage("explorer-numerology"),
  horoscope: siteImage("explorer-horoscope"),
  zodiac: siteImage("explorer-zodiac"),
  eclipse: siteImage("explorer-eclipse"),
  birthday: siteImage("explorer-birthday"),
};

export default function StellaToolsOverview() {
  const { t } = usePreferences();

  return (
    <ExploreShell
      banner={<SiteBanner name="celestial-hero" />}
      title={celestialEntries[0].title}
      description={celestialSectionCopy.description}
      toolsHeading={{ zh: "13 个探索工具", en: "13 Exploration Modules" }}
      toolsContent={
        <ul className={styles.cards}>
          {stellaTools.map((tool, index) => {
            const id = tool.slug || "calculator";
            return (
              <li key={id}>
                <Link href={stellaHref(tool.slug)} className={styles.card} data-stella-tool={id} data-tool-index={index + 1}>
                  <div className={styles.media}>
                    <Image src={updatedToolImages[tool.slug] ?? `/api/stella/explorer-images/${id}`} alt="" fill
                      sizes="(min-width: 1200px) 276px, (min-width: 1024px) 25vw, (min-width: 640px) 33vw, 50vw" />
                  </div>
                  <div className={styles.copy}>
                    <h3>{t(tool)}</h3>
                    <p>{t(toolDescriptions[tool.slug])}</p>
                    <ArrowRight aria-hidden="true" size={16} className={styles.arrow} />
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>
      }
    />
  );
}
