"use client";

import { siteImage, type SiteImageName } from "@/lib/site-images";
import Image from "next/image";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import tarotStyles from "@/components/site/home-tarot-portals.module.css";
import { usePreferences, type LocalizedCopy } from "@/components/site/preferences-provider";
import { Card, CardContent } from "@/components/ui/card";
import styles from "@/features/thoth/components/knowledge-entries.module.css";

type Entry = {
  id: string;
  href: string;
  image: SiteImageName;
  title: LocalizedCopy;
  description: LocalizedCopy[];
  action: LocalizedCopy;
};

function ConnectionEntry({ id, href, image, title, description, action }: Entry) {
  const { t } = usePreferences();
  return <section id={id} className="flex min-w-0 flex-col py-8 sm:py-10">
    <Link href={href} className="group block w-full flex-1">
      <Card className={`${styles.card} brand-home-card transition-colors group-hover:border-[var(--primary)]`}>
        <div className={styles.media}>
          <Image src={siteImage(image)} alt="" fill sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw" className={styles.image} />
        </div>
        <CardContent className={styles.copy}>
          <h2 className="text-xl font-semibold text-[var(--heading)]">{t(title)}</h2>
          {description.map((paragraph) => <p key={paragraph.en}>{t(paragraph)}</p>)}
          <span className={`${buttonVariants({ variant: "primary", size: "sm" })} ${tarotStyles.action} home-card-action mt-auto self-center`}>
            {t(action)} <ChevronRight size={16} aria-hidden />
          </span>
        </CardContent>
      </Card>
    </Link>
  </section>;
}

export default function ContactEntry() {
  return <ConnectionEntry id="home-contact" href="/contact" image="home-contact"
    title={{ en: "SEND A MESSAGE", zh: "星语传讯" }}
    description={[
      { zh: "让每一次相遇，都从一封星辰留言与反馈开始。", en: "Every connection begins with a message beneath the stars." }
    ]}
    action={{ zh: "发送留言", en: "Send a message" }} />;
}

export function CommunityEntry() {
  return <ConnectionEntry id="home-community" href="/community" image="home-community"
    title={{ zh: "星辰社区", en: "STELLAR COMMUNITY" }}
    description={[{ zh: "因星辰相遇，伴彼此成长。", en: "United by the Stars. Growing Together." }]}
    action={{ zh: "探索社区", en: "Explore" }} />;
}

export function ShopEntry() {
  return <ConnectionEntry id="home-shop" href="/services" image="home-shop"
    title={{ zh: "奥秘商店", en: "Mystic Shop" }}
    description={[{ zh: "珍藏星辰之美，开启探索之旅。", en: "Treasure the Magic. Embrace the Journey." }]}
    action={{ zh: "浏览商品", en: "Browse products" }} />;
}
