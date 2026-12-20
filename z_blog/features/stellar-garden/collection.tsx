"use client";

import { usePreferences } from "@/components/site/preferences-provider";
import { ButtonLink } from "@/components/ui/button";
import { AppleCard } from "./card";
import { AppleName } from "./garden";
import type { Apple } from "./model";

export function StellarCardCollection({ apples }: { apples: Apple[] }) {
  const { t } = usePreferences();
  return (
    <section id="stellar-card-collection" className="scroll-mt-24 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-xl font-semibold">{t({ zh: "我的星辰苹果收藏", en: "My stellar apple collection" })}</h2>
        <ButtonLink href="/apple-tree#stellar-garden" variant="secondary">{t({ zh: "打开我的花园", en: "Open my garden" })}</ButtonLink>
      </div>
      {apples.length ? apples.map((apple) => (
        <details key={apple.id} className="rounded-xl border border-[var(--border)] p-4">
          <summary className="cursor-pointer"><AppleName planet={apple.planet} /></summary>
          <div className="mt-3"><AppleCard apple={apple} /></div>
        </details>
      )) : <p className="text-sm text-[var(--text-soft)]">{t({ zh: "收藏的星辰之果会出现在这里。", en: "Saved stellar apple cards will appear here." })}</p>}
    </section>
  );
}
