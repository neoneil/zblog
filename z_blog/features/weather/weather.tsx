"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import cardEffects from "@/features/stella/components/card-effects.module.css";
import { ThothReadingLinks } from "@/features/stellar-garden/thoth-reading-links";
import { thothForWeatherCard } from "./thoth-card";
import groups from "./data.json";
import { WeatherReflectionAnswer } from "./reflection-answer";

const icons = ["🌧️", "⛈️", "☁️", "🔥", "🌫️", "🌷", "☀️", "🌅", "🌙"];
const supportMoods = new Set(["绝望", "崩溃", "无助"]);

export default function Weather({ initialMood }: { initialMood?: number }) {
  const initialCategory = groups.findIndex(({ items }) => items.some(({ id }) => id === initialMood));
  const [category, setCategory] = useState(Math.max(0, initialCategory));
  const [mood, setMood] = useState<number | null>(initialCategory === -1 ? null : initialMood ?? null);
  const dialog = useRef<HTMLDialogElement>(null);
  const group = groups[category];
  const result = group?.items.find(({ id }) => id === mood);

  const thoth = result ? thothForWeatherCard(result.cardEn) : null;

  useEffect(() => {
    const element = dialog.current;
    if (result && element && !element.open) element.showModal();
  }, [result]);

  return (
    <div id="weather" className="mx-auto max-w-5xl scroll-mt-24">
      <header className="mt-4 px-2 py-5 text-center sm:py-8">
        <h2 className="text-3xl font-bold !text-[#edc891] sm:text-5xl">小熊的78种心灵天气</h2>
        <p className="mt-4 !text-[#f9eadb]">每一种情绪，都有属于自己的天空。</p>
      </header>
      <section className="mt-8" aria-labelledby="weather-categories">
        <h2 id="weather-categories" className="mb-4 text-xl font-semibold">今天，你的心情更接近哪一类？</h2>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {groups.map(({ zh, en, items }, index) => (
            <button key={zh} type="button" aria-pressed={category === index}
              onClick={() => { setCategory(index); setMood(null); }}
              className={`${cardEffects.glow} rounded-2xl border border-[var(--border)] bg-[var(--card)] p-4 text-left aria-pressed:border-[var(--primary)] aria-pressed:bg-[var(--bg-soft)] sm:p-5`}>
              <span aria-hidden="true" className="mb-2 block text-xl">{icons[index]}</span>
              <span className="block font-semibold">{zh}</span>
              <span className="mt-1 block text-xs text-[var(--text-soft)]">{en} · {items.length} 种感受</span>
            </button>
          ))}
        </div>
      </section>
      {group && (
        <section className="mt-8 rounded-2xl border border-[var(--border)] bg-[var(--card)] p-5" aria-labelledby="weather-moods">
          <h2 id="weather-moods" className="mb-4 text-xl font-semibold">选择最贴近你的感受</h2>
          <div className="flex flex-wrap gap-2">
            {group.items.map((item) => (
              <Button key={item.id} type="button" variant="secondary" className={cardEffects.glow} aria-haspopup="dialog"
                onClick={() => setMood(item.id)}>
                {item.mood}
              </Button>
            ))}
          </div>
        </section>
      )}
      <dialog ref={dialog} aria-labelledby="weather-result" onClose={() => setMood(null)}
        className="m-auto max-h-[88dvh] w-[calc(100%-2rem)] max-w-2xl overflow-y-auto rounded-3xl border border-[var(--border)] bg-[var(--card)] p-5 text-[var(--text)] shadow-xl backdrop:bg-[#130e21]/75 sm:p-8">
        {result && group && (
          <>
            <div className="mb-6 flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="mb-2 text-sm text-[var(--text-soft)]">{group.zh} · {result.mood}</p>
                <h2 id="weather-result" className="text-2xl font-bold">{result.icon} {result.weather}</h2>
                <p className="mt-1 text-sm text-[var(--text-soft)]">{result.english}</p>
              </div>
              <form method="dialog"><Button type="submit" variant="ghost" className={`${cardEffects.glow} border border-transparent`}>关闭</Button></form>
            </div>
            <h3 className="mb-2 font-semibold">今日内心天气预报</h3>
            <p className="leading-8">{result.forecast}</p>
            {supportMoods.has(result.mood) && (
              <a href="https://www.lifeline.org.au/131114/" target="_blank" rel="noreferrer" className="mt-3 inline-block underline">
                获取专业支持 · Lifeline Australia
              </a>
            )}
            <div className="my-6 flex items-center gap-4 rounded-2xl border border-[var(--border)] p-4">
              <Image src={result.image} width={76} height={130} alt={result.card} className="h-auto w-[76px] shrink-0 rounded-md" />
              <div>
                <h3 className="font-semibold">{result.card} · {result.cardEn}</h3>
                <p className="mt-2">自我探索方向 · {result.direction}</p>
              </div>
            </div>
            <div className="space-y-4 leading-7">
              {thoth && <ThothReadingLinks card={thoth} />}
              <div><h3 className="font-semibold">小熊暖心寄语</h3><p>{result.message}</p></div>
              <div><h3 className="font-semibold">今日灵魂之问</h3><p>{result.question}</p><WeatherReflectionAnswer key={result.id} moodId={result.id} /></div>
              <div><h3 className="font-semibold">今天的小练习</h3><p>{result.practice}</p></div>
            </div>
          </>
        )}
      </dialog>
      <p className="mt-8 text-sm text-[var(--text-soft)]">这里提供情绪陪伴、自我探索和日常自我关怀，专业心理咨询及医疗服务请由专业人员提供。</p>
    </div>
  );
}
