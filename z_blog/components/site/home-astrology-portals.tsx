"use client";

import Image from "next/image";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { buttonVariants } from "@/components/ui/button";
import { astrologyCollections } from "@/features/services/lib/astrology-collections";
import { siteImage } from "@/lib/site-images";
import { usePreferences, type LocalizedCopy } from "./preferences-provider";
import styles from "./home-tarot-portals.module.css";

const entries: { href: string; title: LocalizedCopy; description: LocalizedCopy; image: string }[] = [
  {
    href: "/astrology-readings",
    title: { zh: "占星在线测算", en: "Online Astrology Tools" },
    description: { zh: "本命星图、双人合盘、星辰命盘与生命灵数。", en: "Natal charts, synastry, stellar birth charts and numerology." },
    image: siteImage("astrology-online"),
  },
  {
    href: "/astrology-readings/email",
    title: astrologyCollections.email.title,
    description: astrologyCollections.email.description,
    image: siteImage("home-astrology-email"),
  },
  {
    href: "/astrology-readings/voice",
    title: astrologyCollections.voice.title,
    description: astrologyCollections.voice.description,
    image: siteImage("home-astrology-voice"),
  },
  {
    href: "/services/astrological-forecasting-with-transits",
    title: { zh: "占星研习", en: "Astrology Courses" },
    description: { zh: "与占星师一对一学习，循序探索星盘、行星与运势。", en: "Study charts, planets and transits one-on-one with an astrologer." },
    image: siteImage("home-astrology-study"),
  },
];

export default function HomeAstrologyPortals() {
  const { t } = usePreferences();
  return (
    <section id="home-calculators" className={styles.section} aria-labelledby="home-astrology-heading">
      <header className={styles.header}>
        <h2 id="home-astrology-heading" className="text-2xl font-semibold">
          {t({ zh: "星图与命数", en: "Cosmic Blueprints" })}
        </h2>
      </header>
      <div className={styles.grid}>
        {entries.map((entry) => (
          <Link key={entry.href} href={entry.href} className={styles.cardLink}>
            <Card className={styles.card}>
              <div className={styles.media}>
                <Image src={entry.image} alt="" fill className={styles.contained}
                  sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw" />
              </div>
              <CardContent className={styles.copy}>
                <h3 className={styles.title}>{t(entry.title)}</h3>
                <p className={styles.description}>{t(entry.description)}</p>
                <span className={`${buttonVariants({ variant: "primary", size: "sm" })} ${styles.action}`}>
                  {t({ zh: "进入", en: "Explore" })}
                  <ChevronRight size={16} aria-hidden />
                </span>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>
    </section>
  );
}
