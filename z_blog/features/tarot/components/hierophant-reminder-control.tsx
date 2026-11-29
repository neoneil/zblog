"use client";

import { useState, useTransition } from "react";
import { Button, ButtonLink } from "@/components/ui/button";
import { usePreferences } from "@/components/site/preferences-provider";
import { setLoveReminder } from "../lib/hierophant-reminder-actions";

export type ReminderState = "guest" | "unverified" | "subscribed" | "unsubscribed";

export function HierophantReminderControl({ state }: { state: ReminderState }) {
  const { t, language } = usePreferences();
  const [pending, startTransition] = useTransition();
  const [notice, setNotice] = useState("");
  const subscribed = state === "subscribed";

  function update() {
    startTransition(async () => {
      try {
        if (await setLoveReminder(!subscribed, language)) {
          setNotice(subscribed
            ? t({ zh: "已取消每周提醒。", en: "Weekly reminders turned off." })
            : t({ zh: "已订阅每周提醒。", en: "Weekly reminders turned on." }));
          return;
        }
      } catch {
        // Keep the prior preference when the request fails.
      }
      setNotice(t({ zh: "暂时无法更新订阅，请稍后重试。", en: "We could not update your subscription. Try again later." }));
    });
  }

  return (
    <div className="space-y-3 rounded-xl border border-[var(--border)] bg-[var(--card)] p-5">
      <h2 className="text-xl font-semibold">{t({ zh: "教皇的每周提醒", en: "The Hierophant’s weekly reminder" })}</h2>
      <p className="text-sm text-[var(--text-soft)]">
        {t({ zh: "每周通过邮件收到一道公开问题。你可以随时取消订阅。", en: "Get one public question by email each week. You can unsubscribe at any time." })}
      </p>
      {state === "guest" ? (
        <ButtonLink href="/login?next=%2Ftarot-ai%2Frelationships" variant="secondary">{t({ zh: "登录后订阅", en: "Sign in to subscribe" })}</ButtonLink>
      ) : state === "unverified" ? (
        <p>{t({ zh: "请先验证邮箱。", en: "Verify your email address to subscribe." })}</p>
      ) : (
        <Button variant="secondary" disabled={pending} onClick={update}>
          {subscribed ? t({ zh: "取消每周提醒", en: "Turn off weekly reminders" }) : t({ zh: "订阅每周提醒", en: "Subscribe to weekly reminders" })}
        </Button>
      )}
      {notice && <p role="status">{notice}</p>}
    </div>
  );
}
