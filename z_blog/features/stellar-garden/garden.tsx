"use client";

import { useState, useTransition, type FormEvent } from "react";
import { Button, ButtonLink } from "@/components/ui/button";
import { usePreferences } from "@/components/site/preferences-provider";
import { planets } from "@/features/astrology-dice/knowledge";
import { setStellarGardenPublic, updateStellarApple } from "./actions";
import { GardenAtlas, GrowthTimeline, HouseAppleRing, HouseDial } from "./garden-atlas";
import { AppleCard } from "./card";
import { StellarReading } from "./report";
import { appleColors, gardenReportPrefix, philosophies, practices, seedNames, stages, type Apple, type Garden, type PublicApple } from "./model";

export function Fruit({ apple }: { apple: PublicApple }) {
  return (
    <span aria-hidden className="relative inline-grid size-8 shrink-0 place-items-center rounded-[46%_46%_42%_42%] text-sm font-bold text-[#22162c] before:absolute before:-top-1 before:left-1/2 before:h-1.5 before:w-2.5 before:rotate-[-24deg] before:rounded-full before:bg-[#8dc7a6]"
      style={{ backgroundColor: appleColors[apple.sign - 1], transform: `scale(${0.7 + apple.stage * 0.045})`, boxShadow: apple.stage >= 6 ? "0 0 15px #edcc89aa" : "inset 0 -4px 9px #40244c55" }}>
      {planets[apple.planet - 1].symbol}
    </span>
  );
}

export function AppleName({ planet }: { planet: number }) {
  const { language } = usePreferences();
  const [zh, en] = seedNames[planet - 1];
  return language === "zh" ? `${zh}之果` : `The Apple of ${en}`;
}

export function GardenExperience({ garden, signedIn }: { garden: Garden | null; signedIn: boolean }) {
  const { t } = usePreferences();
  const [house, setHouse] = useState<number | null>(null);
  const [pending, start] = useTransition();
  const [failed, setFailed] = useState(false);
  const privateApples = garden?.apples ?? [];
  const visibleApples = privateApples.filter((apple) => house === null || apple.house === house);

  return (
    <section id="stellar-garden" aria-labelledby="stellar-garden-title" className="mt-8 space-y-10 rounded-3xl border border-[#ab83d6]/45 bg-[radial-gradient(ellipse_at_top,#312351,#18142e_65%)] p-3 text-[#f7e6f7] sm:space-y-14 sm:p-8 lg:p-10">
      <header className="text-center">
        <h2 id="stellar-garden-title" className="text-[2rem] sm:text-4xl font-semibold !text-[#edc891]">{t({ zh: "我的星辰苹果树", en: "My Stellar Apple Tree" })}</h2>
        <p className="mt-2">{t({ zh: "星辰是镜子，骰子是钥匙，苹果树是成长的见证。", en: "The stars are mirrors, the dice are keys, and the apple trees bear witness to our growth." })}</p>
        <p className="mx-auto mt-4 max-w-xl whitespace-pre-line text-sm leading-relaxed sm:text-base">
          {t({
            zh: "让每一份心声，都在星光下生根。\n让每一次觉醒，都在生命中结果。",
            en: "Let every heartfelt word take root beneath the stars.\nLet every awakening bear fruit in life.",
          })}
        </p>
      </header>
      {signedIn && !garden && <p role="status" className="text-center">{t({ zh: "暂时无法加载你的花园。", en: "Your garden is temporarily unavailable." })}</p>}
      <HouseAppleRing />
      <GardenAtlas />
      <HouseDial selected={house} onSelect={(number) => setHouse((current) => current === number ? null : number)} />
      <GrowthTimeline />
      <section className="space-y-4" aria-label={t({ zh: "我的成长记录", en: "My growth records" })}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-xl font-semibold !text-[#edc891]">{house ? t({ zh: `第 ${house} 宫的苹果`, en: `Apples in house ${house}` }) : t({ zh: "我的成长记录", en: "My growth records" })}</h3>
        {garden && (
          <Button variant="secondary" disabled={pending} onClick={() => start(async () => {
            setFailed(false);
            try { setFailed(!(await setStellarGardenPublic(!garden.published_at))); }
            catch { setFailed(true); }
          })}>{garden.published_at ? t({ zh: "将花园设为私密", en: "Make garden private" }) : t({ zh: "公开整座花园", en: "Publish garden" })}</Button>
        )}
      </div>
      {failed && <p role="alert">{t({ zh: "花园状态未更新，请重试。", en: "The garden could not be updated. Try again." })}</p>}
      {garden && (
        <p className="text-sm text-[#dfc7ab]">{garden.published_at
          ? t({ zh: "花园已公开。设为私密后，单独公开的苹果仍会出现在社区。", en: "Your garden is public. Individually published apples stay public if you make the garden private." })
          : t({ zh: "花园是私密的。公开后，社区会显示你的苹果、宫位和成长阶段。", en: "Your garden is private. Publishing shows your apples, houses and growth stages in the community." })}</p>
      )}
      {!signedIn && <ButtonLink href="/login?next=%2Fapple-tree%23stellar-garden">{t({ zh: "登录查看我的花园", en: "Sign in to see my garden" })}</ButtonLink>}
      <div className="grid gap-3">
        {visibleApples.map((apple) => <Growth key={apple.id} apple={apple} inheritedPublic={Boolean(garden?.published_at)} />)}
        {signedIn && visibleApples.length === 0 && (
          <p className="text-sm text-[#dfc7ab]">{t({ zh: "这里还没有成长记录。", en: "There are no growth records here yet." })}</p>
        )}
      </div>
      </section>
    </section>
  );
}

function Growth({ apple, inheritedPublic }: { apple: Apple; inheritedPublic: boolean }) {
  const { t, language } = usePreferences();
  const zh = language === "zh";
  const stage = apple.journal.length;
  const mature = stage === stages.length - 1;
  const [note, setNote] = useState("");
  const [pending, start] = useTransition();
  const [feedback, setFeedback] = useState("");
  function update(change: "grow" | "publish" | "private" | "save", event?: FormEvent<HTMLFormElement>) {
    event?.preventDefault();
    setFeedback("");
    start(async () => {
      try {
        if (await updateStellarApple(apple.id, change, note, stage)) {
          if (change === "grow") setNote("");
          setFeedback(t({ zh: "已保存。", en: "Saved." }));
        } else {
          setFeedback(t({ zh: "未能保存，请刷新后重试。", en: "Could not save. Refresh and try again." }));
        }
      } catch {
        setFeedback(t({ zh: "未能保存，请刷新后重试。", en: "Could not save. Refresh and try again." }));
      }
    });
  }

  return (
    <article id={`stellar-apple-${apple.id}`} className="scroll-mt-24 rounded-xl border border-[#b8915d]/40 bg-[#332443] p-4">
      <h4 className="font-semibold">
        <span className="inline-flex flex-wrap items-center gap-3 align-middle"><Fruit apple={{ ...apple, stage }} /><AppleName planet={apple.planet} /> · {stages[stage][zh ? 0 : 1]}</span>
      </h4>
      <div className="mt-4 space-y-4">
        <p className="text-sm text-[#dfc7ab]">{t({ zh: `第 ${apple.house} 宫`, en: `House ${apple.house}` })} · {philosophies[apple.sign - 1][zh ? 0 : 1]}</p>
        <p className="whitespace-pre-wrap [overflow-wrap:anywhere]">{apple.question}</p>
        <details className="rounded-lg border border-[#b8915d]/35 p-3">
          <summary className="cursor-pointer">{t({ zh: "本次种子的四段解读", en: "Reading for this seed" })}</summary>
          <div className="mt-3"><StellarReading value={gardenReportPrefix + JSON.stringify(apple.report)} /></div>
        </details>
        {apple.roll_id && <a className="underline" href={`/account#dice-record-${apple.roll_id}`}>{t({ zh: "查看原骰子解读", en: "View the original dice reading" })}</a>}
        <GrowthTimeline stage={stage} />
        {apple.journal.length > 0 && (
          <dl className="space-y-2">
            {apple.journal.map((entry, index) => <div key={index}><dt className="text-sm text-[#f4cf9a]">{stages[index + 1][zh ? 0 : 1]}</dt><dd className="whitespace-pre-wrap [overflow-wrap:anywhere]">{entry.text}</dd></div>)}
          </dl>
        )}
        {!mature && (
          <form onSubmit={(event) => update("grow", event)} className="grid gap-2">
            <label htmlFor={`note-${apple.id}`}>{practices[stage][zh ? 0 : 1]}</label>
            <textarea id={`note-${apple.id}`} required rows={3} maxLength={1000} value={note} readOnly={pending}
              onChange={(event) => setNote(event.target.value)} className="rounded-lg border border-[#b8915d]/50 bg-[#21172d] p-3" />
            <Button type="submit" disabled={pending || !note.trim()} className="justify-self-start">{t({ zh: `提交记录 · ${stages[stage + 1][0]}`, en: `Save reflection · ${stages[stage + 1][1]}` })}</Button>
          </form>
        )}
        {mature && <AppleCard apple={apple} />}
        <div className="flex flex-wrap gap-2">
          <Button variant="secondary" disabled={pending} onClick={() => update(apple.published_at ? "private" : "publish")}>
            {apple.published_at ? t({ zh: "撤回单独公开", en: "Unpublish individual apple" }) : t({ zh: "单独公开苹果", en: "Publish this apple" })}
          </Button>
          {mature && <Button variant="secondary" disabled={pending || Boolean(apple.saved_at)} onClick={() => update("save")}>
            {apple.saved_at ? t({ zh: "已加入私人收藏", en: "Saved to private collection" }) : t({ zh: "收藏星语卡", en: "Save to private collection" })}
          </Button>}
        </div>
        {inheritedPublic && <p className="text-sm text-[#dfc7ab]">{t({ zh: "花园公开期间，这颗苹果也会随花园展示。", en: "This apple is also visible as part of your public garden." })}</p>}
        {feedback && <p className="text-sm" role="status">{feedback}</p>}
      </div>
    </article>
  );
}
