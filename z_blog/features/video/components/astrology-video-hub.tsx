"use client";

import Image from "next/image";
import { ArrowRight, ExternalLink, Film, Play } from "lucide-react";
import { productHref, type Product } from "@/features/services/lib/catalog";
import { ButtonLink } from "@/components/ui/button";
import { usePreferences } from "@/components/site/preferences-provider";
import archiveStyles from "@/features/thoth/components/knowledge-entries.module.css";

const modules = [
  {
    id: "channel", icon: Play, image: "/video-hub/xingchenyingyuan01.png",
    alt: { zh: "Stellarnests YouTube 频道", en: "Stellarnests YouTube channel" },
    category: "STELLARNESTS",
    title: { zh: "星空下的频道", en: "A CHANNEL UNDER THE STARS" },
    description: { zh: "走进 Stellarnests 的 YouTube 频道，跟随影像探索占星、星空与内在世界。", en: "Visit Stellarnests on YouTube and explore astrology, the sky and the inner world through video." },
    action: { zh: "前往 YouTube 频道", en: "Visit YouTube Channel" },
    href: "https://www.youtube.com/@Stellarnests", external: true,
  },
  {
    id: "stories", icon: Film, image: "/video-hub/xingchenyingyuan02.png",
    alt: { zh: "让我们再死一次小说影像", en: "Let Us Die Once More story videos" },
    category: "ASTROLOGY STORIES",
    title: { zh: "星尘物语", en: "STARDUST STORIES" },
    description: { zh: "循着星象与塔罗的象征，走进一个关于命运、情感与成长的幻想世界。愿你在别人的故事里，看见自己的影子，在命运的迷雾中，找到属于自己的方向。，进入小说影像，让故事成为理解命运与自我的另一种视角。", en: "Explore novel videos inspired by astrology and tarot symbolism, where stories offer another perspective on fate and the self." },
    action: { zh: "探索小说视频", en: "Explore Novel Videos" },
    href: "/tarot-novel", external: false,
  },
] as const;

export default function AstrologyVideoHub({ courses }: { courses: Product[] }) {
  const { t } = usePreferences();
  const entries = [...modules, ...courses.map((course) => ({
    id: course.id,
    image: course.image,
    alt: course.title,
    title: course.title,
    description: course.subtitle ?? course.intro,
    action: { zh: "查看课程", en: "View course" },
    href: productHref(course),
    external: false,
  }))];
  return (
    <main className="min-h-screen bg-[var(--bg)] text-[var(--text-soft)]">
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
        <header className="mb-10 max-w-2xl">
          <h1 className="text-3xl font-semibold leading-tight text-[var(--archive-heading)] sm:text-4xl">{t({ zh: "星学影院", en: "LEARNING VIDEOS" })}</h1>
          <p className={`${archiveStyles.subtitle} mt-3`}>{t({ zh: "看见星辰的奥秘，读懂内心的宇宙。", en: "Discover the mysteries of the stars. Understand the universe within." })}</p>
        </header>
        <div className="divide-y divide-[var(--border)]">
          {entries.map((item, index) => {
            return (
              <section key={item.id} aria-labelledby={item.id} className="grid gap-6 py-8 first:pt-0 sm:py-10 md:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] md:items-center md:gap-12">
                <div className="relative aspect-[16/10] overflow-hidden rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--card)]">
                  <Image src={item.image} alt={t(item.alt)} fill sizes="(min-width: 768px) 480px, 100vw" className="object-contain" priority={index === 0} />
                </div>
                <div className="min-w-0">
                  <h2 id={item.id} className="text-2xl leading-snug text-[var(--heading)]">{t(item.title)}</h2>
                  <p className={`${archiveStyles.subtitle} mt-4`}>{t(item.description)}</p>
                  <div className="mt-6">
                    <ButtonLink href={item.href} target={item.external ? "_blank" : undefined} rel={item.external ? "noopener noreferrer" : undefined} className="max-w-full gap-2 whitespace-normal">
                      {t(item.action)}
                      {item.external ? <ExternalLink size={16} className="shrink-0" aria-hidden="true" /> : <ArrowRight size={16} className="shrink-0" aria-hidden="true" />}
                    </ButtonLink>
                  </div>
                </div>
              </section>
            );
          })}
        </div>
      </div>
    </main>
  );
}
