"use client";

import Image from "next/image";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { buttonVariants } from "@/components/ui/button";
import { astrologyHomePortals } from "@/features/stella/lib/astrology-portals";
import { usePreferences } from "./preferences-provider";
import styles from "./home-tarot-portals.module.css";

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
        {astrologyHomePortals.map((entry) => (
          <Link key={entry.href} href={entry.href} className={styles.cardLink}>
            <Card className={`${styles.card} brand-home-card`}>
              <div className={styles.media}>
                <Image src={entry.image} alt="" fill className={styles.cover}
                  sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw" />
              </div>
              <CardContent className={styles.copy}>
                <h3 className={styles.title}>{t(entry.title)}</h3>
                <p className={styles.description}>{t(entry.description)}</p>
                <span className={`${buttonVariants({ variant: "primary", size: "sm" })} ${styles.action}`}>
                  {t(entry.action)}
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
