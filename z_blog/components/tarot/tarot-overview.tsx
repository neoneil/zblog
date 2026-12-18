"use client";

import Image from "next/image";
import Link from "next/link";
import Container from "@/components/site/container";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { usePreferences } from "@/components/site/preferences-provider";
import { tarotModeOrder, tarotModes } from "@/lib/tarot/reading-modes";
import { TarotNavButton } from "./tarot-nav-button";
import styles from "./tarot-overview.module.css";


export default function TarotOverview() {
  const { t, language, setLanguage } = usePreferences();
  return <main className={styles.overview}>
    <Container>
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border)] pb-4">
        <nav aria-label={t({ zh: "韦特塔罗导航", en: "Rider–Waite navigation" })} className="flex flex-wrap gap-2">
          <TarotNavButton href="/feishu-docs" kind="catalog">{t({ zh: "牌义目录", en: "Card Meanings" })}</TarotNavButton>
          <TarotNavButton href="/parentinglab/asktarotmom" kind="reading" current>{t({ zh: "抽牌解读", en: "Readings" })}</TarotNavButton>
        </nav>
        <div role="group" aria-label={t({ zh: "语言", en: "Language" })} className="flex gap-1">
          <Button size="sm" lang="zh-CN" variant={language === "zh" ? "primary" : "secondary"} aria-pressed={language === "zh"} onClick={() => setLanguage("zh")}>中文</Button>
          <Button size="sm" lang="en" variant={language === "en" ? "primary" : "secondary"} aria-pressed={language === "en"} onClick={() => setLanguage("en")}>English</Button>
        </div>
      </div>
      <header className={styles.heading}>
        <h1>Ask Tarot <span lang="zh-CN">问问塔罗</span></h1>
        <p>{t({ zh: "此刻，你想探索什么？", en: "What would you like to explore today?" })}</p>
      </header>
      <section className={styles.grid} aria-label={t({ zh: "选择塔罗牌阵", en: "Choose a tarot reading" })}>
        {tarotModeOrder.map(mode => {
          const config = tarotModes[mode];
          return <Link key={mode} href={config.href} className={styles.modeLink}>
            <Card className={styles.modeCard}>
              <div className={styles.art}>
                <Image src={encodeURI(config.image)} alt={t(config.title)} fill
                  sizes="(min-width: 1024px) 220px, 180px" className={styles.image} />
              </div>
              <CardContent className={styles.details}>
                <Badge variant="secondary">{config.positions.length} {t({ zh: "张牌", en: config.positions.length === 1 ? "card" : "cards" })}</Badge>
                <h2>{t(config.title)}</h2>
                <p>{t(config.description)}</p>
                <span className={styles.begin}>{t({ zh: "开始抽牌", en: "Begin reading" })} →</span>
              </CardContent>
            </Card>
          </Link>;
        })}
      </section>
    </Container>
  </main>;
}
