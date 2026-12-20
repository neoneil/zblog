"use client";

import { useState, useTransition, type CSSProperties, type FormEvent } from "react";
import { Button, ButtonLink } from "@/components/ui/button";
import { usePreferences } from "@/components/site/preferences-provider";
import { houses, planets } from "@/features/astrology-dice/knowledge";
import { setStellarGardenPublic, updateStellarApple } from "./actions";
import { AppleCard } from "./card";
import { StellarReading } from "./report";
import { appleColors, gardenReportPrefix, philosophies, practices, seedNames, stages, type Apple, type Garden, type PublicApple } from "./model";

const guestApples: PublicApple[] = [
  { id: "sample-1", planet: 4, sign: 8, house: 8, stage: 2 },
  { id: "sample-2", planet: 1, sign: 5, house: 5, stage: 4 },
  { id: "sample-3", planet: 2, sign: 4, house: 4, stage: 6 },
];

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
  const { t, language } = usePreferences();
  const zh = language === "zh";
  const [house, setHouse] = useState<number | null>(null);
  const [pending, start] = useTransition();
  const [failed, setFailed] = useState(false);
  const privateApples = garden?.apples ?? [];
  const displayed = signedIn ? privateApples.map((apple) => ({ ...apple, stage: apple.journal.length })) : guestApples;
  const lit = new Set(displayed.map((apple) => apple.house));

  return (
    <section id="stellar-garden" aria-labelledby="stellar-garden-title" className="mt-10 space-y-6 rounded-3xl border border-[#b8915d]/45 bg-[#251a34] p-5 text-[#f7e6cf] sm:p-8">
      <header className="text-center">
        <h2 id="stellar-garden-title" className="text-3xl font-semibold !text-[#edc891]">{t({ zh: "我的星辰苹果树", en: "My Stellar Apple Tree" })}</h2>
        <p className="mt-2">{t({ zh: "每一次觉察，都种下一颗种子。", en: "Every insight plants a seed." })}</p>
        {!signedIn && <p className="mt-2 text-sm text-[#dfc7ab]">{t({ zh: "示例花园", en: "Example garden" })}</p>}
      </header>
      {signedIn && !garden && <p role="status" className="text-center">{t({ zh: "暂时无法加载你的花园。", en: "Your garden is temporarily unavailable." })}</p>}
      <div className="relative mx-auto grid max-w-xl grid-cols-3 gap-2 sm:aspect-square sm:block">
        <div className="relative col-span-full mx-auto grid aspect-square w-48 place-items-center sm:absolute sm:inset-[22%] sm:w-auto">
          <div aria-hidden className="absolute inset-[3%] rounded-full border border-[#ac875d]/35 bg-[radial-gradient(circle,#654777,#292140_72%)]" />
          <div aria-hidden className="absolute bottom-[14%] h-[47%] w-[10%] rounded-b-lg rounded-t-full bg-gradient-to-r from-[#81584e] to-[#c0916c]" />
          <div className="absolute inset-x-[12%] top-[8%] grid h-[63%] grid-cols-3 auto-rows-min content-start justify-items-center gap-2 overflow-y-auto pt-4 sm:grid-cols-4 rounded-[46%_51%_43%_48%] bg-[radial-gradient(circle_at_top,#619889,#316555_64%,#224638)] px-3 shadow-lg">
            {displayed.map((apple) => signedIn
              ? <a key={apple.id} href={`#stellar-apple-${apple.id}`} onClick={() => setHouse(null)} aria-label={`${t({ zh: "查看苹果", en: "View apple" })} · ${zh ? seedNames[apple.planet - 1][0] : seedNames[apple.planet - 1][1]}`}><Fruit apple={apple} /></a>
              : <Fruit key={apple.id} apple={apple} />)}
          </div>
          <span className="absolute bottom-[3%] text-xs text-[#edc891]">{displayed.length} {t({ zh: "颗已种下", en: "planted" })}</span>
        </div>
        {houses.map((item, index) => {
          const angle = index * Math.PI / 6 - Math.PI / 2;
          const style = { "--garden-x": `${50 + Math.cos(angle) * 41}%`, "--garden-y": `${50 + Math.sin(angle) * 41}%` } as CSSProperties;
          return (
            <button key={item.id} type="button" style={style} aria-pressed={house === item.number}
              onClick={() => setHouse((current) => current === item.number ? null : item.number)}
              className={`min-w-0 rounded-xl border px-1 py-2 text-xs outline-offset-2 sm:absolute sm:left-[var(--garden-x)] sm:top-[var(--garden-y)] sm:w-[19%] sm:-translate-x-1/2 sm:-translate-y-1/2 ${lit.has(item.number) ? "border-[#ebc388] bg-[#604451] text-[#ffebc7]" : "border-[#9e7eac]/45 bg-[#38294a] text-[#dfcce3]"} ${house === item.number ? "ring-2 ring-[#efc58c]" : ""}`}>
              <span className="block font-semibold">{t({ zh: `第 ${item.number} 宫`, en: `House ${item.number}` })}</span>
              {zh ? item.name_cn : item.name_en}
            </button>
          );
        })}
      </div>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-xl font-semibold !text-[#edc891]">{house ? t({ zh: `第 ${house} 宫的苹果`, en: `Apples in house ${house}` }) : t({ zh: "十二宫花园", en: "Garden of twelve houses" })}</h3>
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
          : t({ zh: "花园是私密的。公开后，社区会显示树上的苹果、宫位和成长阶段。", en: "Your garden is private. Publishing shows your apples, houses and growth stages in the community." })}</p>
      )}
      {!signedIn && <ButtonLink href="/login?next=%2Fapple-tree%23stellar-garden">{t({ zh: "登录查看我的花园", en: "Sign in to see my garden" })}</ButtonLink>}
      <div className="grid gap-3">
        {displayed.filter((apple) => house === null || apple.house === house).map((apple) => {
          const full = privateApples.find(({ id }) => id === apple.id);
          return full
            ? <Growth key={apple.id} apple={full} inheritedPublic={Boolean(garden?.published_at)} />
            : <div key={apple.id} className="flex items-center gap-3 rounded-xl border border-[#b8915d]/35 p-3"><Fruit apple={apple} /><AppleName planet={apple.planet} /> · {stages[apple.stage][zh ? 0 : 1]}</div>;
        })}
        {displayed.every((apple) => house !== null && apple.house !== house) && (
          <p className="text-sm text-[#dfc7ab]">{t({ zh: "这里还没有种下种子。", en: "No seeds have been planted here yet." })}</p>
        )}
      </div>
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
    <details id={`stellar-apple-${apple.id}`} className="scroll-mt-24 rounded-xl border border-[#b8915d]/40 bg-[#332443] p-4">
      <summary className="cursor-pointer">
        <span className="inline-flex flex-wrap items-center gap-3 align-middle"><Fruit apple={{ ...apple, stage }} /><AppleName planet={apple.planet} /> · {stages[stage][zh ? 0 : 1]}</span>
      </summary>
      <div className="mt-4 space-y-4">
        <p className="text-sm text-[#dfc7ab]">{t({ zh: `第 ${apple.house} 宫`, en: `House ${apple.house}` })} · {philosophies[apple.sign - 1][zh ? 0 : 1]}</p>
        <p className="whitespace-pre-wrap [overflow-wrap:anywhere]">{apple.question}</p>
        <details className="rounded-lg border border-[#b8915d]/35 p-3">
          <summary className="cursor-pointer">{t({ zh: "本次种子的四段解读", en: "Reading for this seed" })}</summary>
          <div className="mt-3"><StellarReading value={gardenReportPrefix + JSON.stringify(apple.report)} /></div>
        </details>
        {apple.roll_id && <a className="underline" href={`/account#dice-record-${apple.roll_id}`}>{t({ zh: "查看原骰子解读", en: "View the original dice reading" })}</a>}
        <ol className="flex flex-wrap gap-2">
          {stages.map(([cn, en], index) => (
            <li key={en} aria-current={stage === index ? "step" : undefined} className={`rounded border px-2 py-1 text-xs ${index <= stage ? "border-[#e1af77] text-[#f4cf9a]" : "border-[#9e7eac]/45 text-[#dfcce3]"}`}>{zh ? cn : en}</li>
          ))}
        </ol>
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
    </details>
  );
}
