"use client";

import { useEffect, useState, type FormEvent } from "react";
import { usePreferences } from "@/components/site/preferences-provider";
import { Button, ButtonLink } from "@/components/ui/button";
import { getTodayWeatherAnswer, saveTodayWeatherAnswer } from "./reflection-actions";

export function WeatherReflectionAnswer({ moodId }: { moodId: number }) {
  const { t } = usePreferences();
  const [answer, setAnswer] = useState("");
  const [state, setState] = useState<"loading" | "ready" | "saving" | "saved" | "sign-in" | "failed">("loading");

  useEffect(() => {
    let active = true;
    void getTodayWeatherAnswer(moodId).then((result) => {
      if (!active) return;
      if (result.status === "ok") setAnswer(result.answer);
      setState(result.status === "ok" ? "ready" : result.status === "sign-in" ? "sign-in" : "failed");
    }).catch(() => { if (active) setState("failed"); });
    return () => { active = false; };
  }, [moodId]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!answer.trim() || state === "loading" || state === "saving") return;
    setState("saving");
    try {
      const result = await saveTodayWeatherAnswer(moodId, answer);
      if (result.status === "ok") setAnswer(result.answer);
      setState(result.status === "ok" ? "saved" : result.status === "sign-in" ? "sign-in" : "failed");
    } catch {
      setState("failed");
    }
  }

  return (
    <form onSubmit={submit} className="mt-3 space-y-2">
      <label className="block text-sm font-medium" htmlFor={`weather-answer-${moodId}`}>{t({ zh: "写下今天的回答", en: "Write today’s answer" })}</label>
      <textarea id={`weather-answer-${moodId}`} value={answer} rows={3} maxLength={2000}
        onChange={(event) => { setAnswer(event.target.value); if (state === "saved") setState("ready"); }}
        disabled={state === "loading" || state === "saving" || state === "sign-in"}
        className="block w-full rounded-lg border border-[var(--border)] bg-[var(--bg-soft)] p-3 text-sm text-[var(--text)]" />
      {state === "sign-in" ? (
        <ButtonLink href={`/login?next=${encodeURIComponent(`/weather?mood=${moodId}`)}`} size="sm">{t({ zh: "登录后保存", en: "Sign in to save" })}</ButtonLink>
      ) : (
        <Button type="submit" size="sm" disabled={!answer.trim() || state === "loading" || state === "saving"}>
          {state === "saving" ? t({ zh: "保存中…", en: "Saving…" }) : t({ zh: "保存回答", en: "Save answer" })}
        </Button>
      )}
      {state === "saved" && <p role="status" className="text-sm">{t({ zh: "已保存到我的星巢。", en: "Saved to My Account." })}</p>}
      {state === "failed" && <p role="status" className="text-sm">{t({ zh: "暂时无法读取或保存回答，请重试。", en: "Could not load or save the answer. Try again." })}</p>}
    </form>
  );
}
