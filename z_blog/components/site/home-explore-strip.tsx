"use client";

import Link from "next/link";
import Image from "next/image";
import { Sparkle } from "lucide-react";
import { siteImage } from "@/lib/site-images";
import { usePreferences } from "./preferences-provider";
import styles from "./home-explore-strip.module.css";

const entries = [
  {
    id: "archive",
    href: "/esoteric-archive",
    title: { zh: "秘学之源", en: "Esoteric Archive" },
    subtitle: { zh: "探索智慧的起点", en: "Where wisdom begins" },
  },
  {
    id: "celestial",
    href: "/categories/understanding-children",
    title: { zh: "星象与天机", en: "Celestial Insights" },
    subtitle: {
      zh: "行星流转 · 宇宙节律",
      en: "Planetary paths · Cosmic rhythms",
    },
  },
  {
    id: "cinema",
    href: "/parentinglab/healingdaily/videos?category=general",
    title: { zh: "星学影院", en: "Stellar Cinema" },
    subtitle: {
      zh: "神秘影像 · 系统教学",
      en: "Mystic films · Guided learning",
    },
  },
  {
    id: "shop",
    href: "/services",
    title: { zh: "奥秘商店", en: "Mystic Shop" },
    subtitle: {
      zh: "课程 · 解读 · 魔法珍藏",
      en: "Courses · Readings · Treasures",
    },
  },
] as const;

export default function HomeExploreStrip() {
  const { t, language } = usePreferences();
  return (
    <section
      id="home-explore"
      className={styles.section}
      data-language={language}
      aria-label={t({ zh: "探索星辰之巢", en: "Explore Stellarnests" })}
    >
      <ul className={styles.entries}>
        {entries.map((entry) => (
          <li key={entry.id} className={styles.entry}>
            <Link href={entry.href} className={styles.entryLink}>
              <div className={styles.entryMedia}>
                <Image src={siteImage(entry.id)} alt="" fill
                  sizes="(max-width: 639px) 100vw, (max-width: 1023px) 50vw, 25vw" />
              </div>
              <h2 className={styles.title}>{t(entry.title)}</h2>
              <p className={styles.subtitle}>{t(entry.subtitle)}</p>
            </Link>
          </li>
        ))}
      </ul>
      <Sparkle
        aria-hidden="true"
        className={styles.sparkle}
        strokeWidth={1.25}
      />
    </section>
  );
}
