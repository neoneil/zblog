"use client";

import { siteImage } from "@/lib/site-images";
import Image from "next/image";
import { usePreferences } from "./preferences-provider";
import { Card, CardContent } from "@/components/ui/card";
import NewsletterForm from "./newsletter-form";
import styles from "@/features/thoth/components/knowledge-entries.module.css";

export default function NewsletterEntry({ homeCard = false }: { homeCard?: boolean }) {
  const { t } = usePreferences();
  return <Card className={homeCard ? `${styles.card} brand-home-card` : styles.card}>
    <div className={styles.media}>
      <Image src={siteImage(homeCard ? "home-newsletter" : "newsletter")} alt="" fill sizes="(min-width: 1024px) 33vw, 100vw" className={styles.image} />
    </div>
    <CardContent className={styles.copy}>
      <h2 className="text-xl font-semibold text-[var(--heading)]">{t({ en: "NEWSLETTER", zh: "星辰来信" })}</h2>
      <p>{t({ zh: "订阅宇宙的低语，开启属于你的灵魂探索之旅。", en: "Receive celestial insights and begin your journey of self-discovery." })}</p>
      <div className="mt-auto"><NewsletterForm homeCard={homeCard} /></div>
    </CardContent>
  </Card>;
}
