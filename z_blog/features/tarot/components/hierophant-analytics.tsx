"use client";

import { useSyncExternalStore } from "react";
import { usePreferences } from "@/components/site/preferences-provider";

const storageKey = "love-spread-analytics";
const changeEvent = "love-spread-analytics-changed";

function consent() {
  try {
    return localStorage.getItem(storageKey) === "yes";
  } catch {
    return false;
  }
}

function subscribe(listener: () => void) {
  window.addEventListener(changeEvent, listener);
  window.addEventListener("storage", listener);
  return () => {
    window.removeEventListener(changeEvent, listener);
    window.removeEventListener("storage", listener);
  };
}

export function recordLoveSpreadOpen(questionId: string) {
  if (!consent()) return;
  const ids = crypto.getRandomValues(new Uint32Array(2));
  void fetch("/api/tarot/love-events", {
    method: "POST",
    keepalive: true,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ questionId, clientId: `${ids[0]}.${ids[1]}` }),
  }).catch(() => {});
}

export function HierophantAnalyticsConsent() {
  const { t } = usePreferences();
  const checked = useSyncExternalStore(subscribe, consent, () => false);
  return (
    <label className="flex items-start gap-2 text-sm text-[var(--text-soft)]">
      <input type="checkbox" className="mt-1 accent-[var(--primary)]" checked={checked}
        onChange={(event) => {
          localStorage.setItem(storageKey, event.target.checked ? "yes" : "no");
          window.dispatchEvent(new Event(changeEvent));
        }} />
      {t({ zh: "允许向 Google Analytics 发送打开的公开牌阵编号，帮助我们了解哪些题目受欢迎。", en: "Share the public spread ID with Google Analytics to help us understand which questions get opened." })}
    </label>
  );
}
