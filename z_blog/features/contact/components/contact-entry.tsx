"use client";

import { siteImage, type SiteImageName } from "@/lib/site-images";
import Image from "next/image";
import Link from "next/link";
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
      <Card className={`${styles.card} transition-colors group-hover:border-[var(--primary)]`}>
        <div className={styles.media}>
          <Image src={siteImage(image)} alt="" fill sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw" className={styles.image} />
        </div>
        <CardContent className={styles.copy}>
          <h2 className="text-xl font-semibold text-[var(--heading)]">{t(title)}</h2>
          {description.map((paragraph) => <p key={paragraph.en}>{t(paragraph)}</p>)}
          <span className="mt-auto text-sm font-medium">{t(action)} →</span>
        </CardContent>
      </Card>
    </Link>
  </section>;
}

export default function ContactEntry() {
  return <ConnectionEntry id="home-contact" href="/contact" image="contact"
    title={{ en: "SEND A MESSAGE", zh: "星语传讯" }}
    description={[
      { zh: "让每一次相遇，都从一封星辰来信开始。", en: "Every connection begins with a message beneath the stars." },
      { zh: "预约咨询前请先说明你想解决的问题，隔天就会回复。", en: "Before booking a consultation, tell us what you would like to explore. We will reply the following day." },
    ]}
    action={{ zh: "发送留言", en: "Send a message" }} />;
}

export function CommunityEntry() {
  return <ConnectionEntry id="home-community" href="/community" image="community"
    title={{ zh: "星魂社区", en: "STELLAR COMMUNITY" }}
    description={[{ zh: "在星辰之间相遇，认识分享占星与塔罗智慧的同行者。", en: "Meet others exploring astrology, tarot and the stories written in the stars." }]}
    action={{ zh: "进入社区", en: "Explore the community" }} />;
}

export function ShopEntry() {
  return <ConnectionEntry id="home-shop" href="/services" image="shop"
    title={{ zh: "奥秘商店", en: "Mystic Shop" }}
    description={[{ zh: "课程 · 解读 · 魔法珍藏", en: "Courses · Readings · Treasures" }]}
    action={{ zh: "逛奥秘商店", en: "Explore the shop" }} />;
}
