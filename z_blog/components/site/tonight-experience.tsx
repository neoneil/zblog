"use client";

import Image from "next/image";
import { siteImage, siteImages } from "@/lib/site-images";
import { useState } from "react";
import { Reflection, type ReflectionResult } from "@/features/star-message/reflection";
import { usePreferences } from "@/components/site/preferences-provider";

export default function TonightExperience({ initial, canRedraw }: {
  initial: ReflectionResult | null;
  canRedraw: boolean;
}) {
  const { t } = usePreferences();
  const [result, setResult] = useState(initial);
  return (
    <>
      <section aria-labelledby="tonight-title" className="py-6 sm:py-10">
        <h1 id="tonight-title" className="sr-only">
          {t({ zh: "摘一颗星星", en: "Tonight, the Stars Speak" })}
        </h1>
        <Image
          src={siteImage("tonight-hero")}
          data-brand-art
          alt=""
          width={siteImages["tonight-hero"].width}
          height={siteImages["tonight-hero"].height}
          sizes="(max-width: 1280px) 100vw, 1280px"
          priority
          className="block h-auto w-full rounded-[var(--radius-md)]"
        />
      </section>
      <Reflection result={result} canRedraw={canRedraw} onDraw={setResult} />
    </>
  );
}
