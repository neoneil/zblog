"use client";

import Link from "next/link";
import { ArrowUpRight, BookOpen, Sparkles } from "lucide-react";
import { usePreferences } from "@/components/site/preferences-provider";
import styles from "./report-links.module.css";

export function ThothReadingLinks({ card }: { card: { id: string; zh: string; en: string } }) {
  const { t, language } = usePreferences();
  return (
    <div className="grid gap-2 pt-2 text-sm">
      <Link href={`/thoth/tarot?card=${encodeURIComponent(card.id)}&lang=${language}`} className={styles.link}>
        <Sparkles size={16} className="shrink-0 text-[#edc891]" aria-hidden />
        <span className="min-w-0 flex-1 [overflow-wrap:anywhere]">{t({ zh: `透特塔罗延申阅读 ${card.zh} （透特塔罗牌义）`, en: `Thoth Tarot Further Reading · ${card.en} (Card Meaning)` })}</span>
        <ArrowUpRight size={16} className="shrink-0 text-[#edc891]" aria-hidden />
      </Link>
      <Link href={`/posts/tarot-column/card/${encodeURIComponent(card.id)}`} className={styles.link}>
        <BookOpen size={16} className="shrink-0 text-[#edc891]" aria-hidden />
        <span className="min-w-0 flex-1 [overflow-wrap:anywhere]">{t({ zh: `透特塔罗 ${card.zh} （原创故事系列之透特小熊之旅）`, en: `Thoth Tarot · ${card.en} (Little Bear’s Thoth Journey)` })}</span>
        <ArrowUpRight size={16} className="shrink-0 text-[#edc891]" aria-hidden />
      </Link>
    </div>
  );
}
