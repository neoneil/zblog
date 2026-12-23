"use client";

import { useState, useTransition } from "react";
import { Button, ButtonLink } from "@/components/ui/button";
import { usePreferences } from "@/components/site/preferences-provider";
import { plantStellarSeed } from "./actions";
import { readGardenReport } from "./model";

export function PlantSeed({ rollId, report, plantedId }: { rollId: string; report: string; plantedId?: string }) {
  const { t } = usePreferences();
  const [pending, start] = useTransition();
  const [planted, setPlanted] = useState(plantedId);
  const [failed, setFailed] = useState(false);
  if (!readGardenReport(report)) return null;
  if (planted) return <ButtonLink href={`/apple-tree#stellar-apple-${planted}`}>{t({ zh: "已种下 · 查看我的苹果", en: "Planted · See my apple" })}</ButtonLink>;
  return (
    <div>
      <Button disabled={pending} onClick={() => start(async () => {
        setFailed(false);
        try {
          const result = await plantStellarSeed(rollId);
          if (result.ok) setPlanted(result.id);
          else setFailed(true);
        } catch {
          setFailed(true);
        }
      })}>{pending ? t({ zh: "播种中…", en: "Planting…" }) : t({ zh: "种下这颗星辰种子", en: "Plant this stellar seed" })}</Button>
      {failed && <p role="alert" className="mt-2 text-sm">{t({ zh: "播种失败，请稍后重试。", en: "Planting failed. Try again shortly." })}</p>}
    </div>
  );
}
