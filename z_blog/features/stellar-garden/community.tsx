"use client";

import { usePreferences } from "@/components/site/preferences-provider";
import { ButtonLink } from "@/components/ui/button";
import { AppleName, Fruit } from "./garden";
import { stages, type PublicGardenItem } from "./model";

export function CommunityGardens({ entries }: { entries: PublicGardenItem[] }) {
  const { t, language } = usePreferences();
  return (
    <section id="community-stellar-gardens" className="my-8 space-y-4 rounded-3xl border border-[#b8915d]/40 bg-[#281e38] p-5 text-[#f7e6cf] sm:p-7">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-2xl font-semibold !text-[#eac891]">{t({ zh: "星辰花园", en: "Stellar gardens" })}</h2>
        <ButtonLink href="/apple-tree#stellar-garden" variant="secondary">{t({ zh: "我的星辰苹果树", en: "My Stellar Apple Tree" })}</ButtonLink>
      </div>
      {entries.length === 0 ? <p>{t({ zh: "还没有公开的花园或苹果。", en: "No gardens or apples have been published yet." })}</p> : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {entries.map(({ id, kind, apples, publishedAt }) => (
            <article key={id} className="rounded-xl border border-[#b8915d]/30 bg-[#352543] p-4">
              <h3 className="font-semibold !text-[#eac891]">{kind === "garden" ? t({ zh: "星辰花园", en: "Stellar garden" }) : <AppleName planet={apples[0].planet} />}</h3>
              <time dateTime={publishedAt} className="text-xs text-[#dfc7ab]">{new Intl.DateTimeFormat(language === "zh" ? "zh-CN" : "en-AU", {
                dateStyle: "medium", timeZone: "Australia/Sydney",
              }).format(new Date(publishedAt))}</time>
              <ul className="mt-3 max-h-56 space-y-3 overflow-y-auto">
                {apples.map((apple) => (
                  <li key={apple.id} className="flex items-center gap-3 text-sm">
                    <Fruit apple={apple} />
                    <div>
                      {kind === "garden" && <div><AppleName planet={apple.planet} /></div>}
                      <div>{t({ zh: `第 ${apple.house} 宫`, en: `House ${apple.house}` })} · {stages[apple.stage][language === "zh" ? 0 : 1]}</div>
                    </div>
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
