"use client";

import { usePreferences } from "@/components/site/preferences-provider";
import { ButtonLink } from "@/components/ui/button";
import styles from "./home-hero-entry.module.css";

export default function HomeHeroContent() {
  const { t } = usePreferences();

  return (
    <div className={styles.content}>
      <h1 className={styles.title}>
        {t({ en: "STELLARNESTS", zh: "星辰之巢" })}
      </h1>
      <p className={styles.motto}>
        {t({ en: "AMIDST CHAOS, ALWAYS CENTERED", zh: "身处混沌，始终自有中心" })}
      </p>
      <div className={styles.actions}>
        <ButtonLink href="/tonight/star-message" variant="secondary">
          {t({ zh: "星星的告白", en: "Confession of the Stars" })}
        </ButtonLink>
        <ButtonLink href="/apple-tree" variant="secondary">
          {t({ zh: "种下我的苹果树", en: "Plant My Apple Tree" })}
        </ButtonLink>
        <ButtonLink href="/tonight" variant="secondary">
          {t({ zh: "摘一颗星星", en: "Tonight, the Stars Speak" })}
        </ButtonLink>
        <ButtonLink href="/weather" variant="secondary">
          {t({ zh: "小熊的心灵天气", en: "Little Bear’s Inner Weather" })}
        </ButtonLink>
        <ButtonLink href="/heart-dice" variant="secondary">
          {t({ zh: "心骰寻答案", en: "Heart Dice" })}
        </ButtonLink>
        <ButtonLink href="/emotion#bear-room" variant="secondary">
          {t({ zh: "小熊情绪疗愈室", en: "Little Bear’s Feelings Room" })}
        </ButtonLink>
      </div>
    </div>
  );
}
