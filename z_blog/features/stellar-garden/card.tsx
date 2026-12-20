"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { usePreferences } from "@/components/site/preferences-provider";
import { diceFaces } from "@/features/astrology-dice/knowledge";
import { appleColors, seedNames, type Apple } from "./model";

export function AppleCard({ apple }: { apple: Apple }) {
  const { t, language } = usePreferences();
  const [failed, setFailed] = useState(false);
  const zh = language === "zh";
  const { planet, sign, house } = diceFaces([apple.planet, apple.sign, apple.house]);
  const seed = seedNames[apple.planet - 1];
  const name = zh ? `${seed[0]}之果` : `The Apple of ${seed[1]}`;
  const result = zh
    ? `${planet.name_cn} · ${sign.name_cn} · 第 ${house.number} 宫`
    : `${planet.name_en} · ${sign.name_en} · House ${house.number}`;
  const ripened = apple.journal[5]?.at;
  const date = ripened ? new Intl.DateTimeFormat(zh ? "zh-CN" : "en-AU", {
    dateStyle: "medium", timeZone: "Australia/Sydney",
  }).format(new Date(ripened)) : "";
  const entries = [
    [t({ zh: "原问题", en: "Original question" }), apple.question],
    [t({ zh: "苹果寄语", en: "Apple message" }), apple.report.message],
    [t({ zh: "写给未来的自己", en: "To my future self" }), apple.journal[6]?.text ?? ""],
  ];

  async function download() {
    setFailed(false);
    try {
      await document.fonts.ready;
      const canvas = document.createElement("canvas");
      const context = canvas.getContext("2d");
      if (!context) throw new Error("Canvas unavailable");
      canvas.width = 1080;
      const font = "36px system-ui, sans-serif";
      context.font = font;
      const wrap = (value: string, width: number) => value.split("\n").flatMap((paragraph) => {
        const lines: string[] = [];
        let line = "";
        for (const character of paragraph) {
          if (line && context.measureText(line + character).width > width) {
            lines.push(line);
            line = "";
          }
          line += character;
        }
        return [...lines, line];
      });
      const blocks = entries.map(([label, content]) => ({ label, lines: wrap(content, 900) }));
      canvas.height = 440 + blocks.reduce((sum, { lines }) => sum + 85 + lines.length * 52, 0);
      const gradient = context.createLinearGradient(0, 0, 1080, canvas.height);
      gradient.addColorStop(0, "#3b234f");
      gradient.addColorStop(1, "#181122");
      context.fillStyle = gradient;
      context.fillRect(0, 0, canvas.width, canvas.height);
      context.strokeStyle = "#c49b66";
      context.lineWidth = 3;
      context.strokeRect(32, 32, canvas.width - 64, canvas.height - 64);
      context.textAlign = "center";
      context.fillStyle = "#f4cf9a";
      context.font = "28px system-ui, sans-serif";
      context.fillText("STELLARNESTS", 540, 95);
      context.fillStyle = appleColors[apple.sign - 1];
      context.beginPath();
      context.ellipse(519, 169, 31, 35, -.25, 0, 2 * Math.PI);
      context.ellipse(560, 169, 31, 35, .25, 0, 2 * Math.PI);
      context.fill();
      context.fillStyle = "#f4cf9a";
      context.font = "54px system-ui, sans-serif";
      context.fillText(name, 540, 274);
      context.font = "31px system-ui, sans-serif";
      context.fillText(`${result} · ${date}`, 540, 334, 920);
      context.textAlign = "left";
      let y = 420;
      for (const block of blocks) {
        context.fillStyle = "#f4cf9a";
        context.font = "bold 30px system-ui, sans-serif";
        context.fillText(block.label, 90, y);
        y += 55;
        context.font = font;
        context.fillStyle = "#fff0df";
        for (const line of block.lines) {
          context.fillText(line, 90, y);
          y += 52;
        }
        y += 30;
      }
      const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/png"));
      if (!blob) throw new Error("PNG unavailable");
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `stellarnests-apple-${apple.id}.png`;
      link.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch {
      setFailed(true);
    }
  }

  return (
    <div className="space-y-4 rounded-2xl border border-[#bd9766]/60 bg-[radial-gradient(ellipse_at_top,#51365c,#231830_72%)] p-5 text-[#fff0df]">
      <h4 className="text-xl font-semibold !text-[#f4cf9a]">{name}</h4>
      <p className="text-sm">{result} · {date}</p>
      <dl className="space-y-3">
        {entries.map(([label, content]) => (
          <div key={label}>
            <dt className="text-sm font-semibold text-[#f4cf9a]">{label}</dt>
            <dd className="whitespace-pre-wrap [overflow-wrap:anywhere]">{content}</dd>
          </div>
        ))}
      </dl>
      <Button type="button" variant="secondary" onClick={() => void download()}>{t({ zh: "下载 PNG", en: "Download PNG" })}</Button>
      {failed && <p role="alert">{t({ zh: "无法生成图片，请重试。", en: "Could not create the image. Try again." })}</p>}
    </div>
  );
}
