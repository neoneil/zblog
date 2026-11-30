"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { usePreferences } from "@/components/site/preferences-provider";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { natalDrafts, type NatalDraft } from "../lib/natal-consultation-drafts";
import styles from "./email-reading.module.css";

const levels = [
  { zh: "零基础", en: "Complete Beginner" },
  { zh: "基础知识", en: "Basic Knowledge" },
  { zh: "中级水平", en: "Intermediate" },
  { zh: "高级水平", en: "Advanced" },
];
const topics = [
  { zh: "性格与自我探索", en: "Personality & Self-Discovery" },
  { zh: "爱情与亲密关系", en: "Love & Relationships" },
  { zh: "事业与个人方向", en: "Career & Personal Direction" },
  { zh: "天赋与潜能", en: "Talents & Potential" },
  { zh: "情感模式", en: "Emotional Patterns" },
  { zh: "人生挑战与个人成长", en: "Life Challenges & Personal Growth" },
  { zh: "综合本命盘解读", en: "General Birth Chart Reading" },
];
const policies = [
  { slug: "terms-and-conditions", zh: "网站服务条款", en: "Terms & Conditions" },
  { slug: "privacy-policy", zh: "隐私政策", en: "Privacy Policy" },
  { slug: "disclaimer", zh: "免责声明", en: "Disclaimer" },
  { slug: "refund-cancellation-policy", zh: "退款与取消政策", en: "Refund & Cancellation Policy" },
];

export function NatalConsultationHeading() {
  const { t } = usePreferences();
  return (
    <section className="space-y-2">
      <h2 id="natal-consultation-title">{t({ zh: "你的出生资料", en: "Your Birth Information" })}</h2>
      <p>{t({ zh: "请填写出生资料，以便准备你的专属星盘解读。", en: "Please provide your birth details to help us prepare your personalised reading." })}</p>
    </section>
  );
}

export function NatalConsultationForm({ productId, onAdd }: { productId: string; onAdd: () => void }) {
  const { t } = usePreferences();
  const [draft] = useState(() => natalDrafts[productId]);
  const [unknown, setUnknown] = useState(draft?.unknown ?? false);
  const [error, setError] = useState(false);
  const fields = [
    { name: "name", zh: "姓名", en: "Full Name", type: "text", autoComplete: "name" },
    { name: "date", zh: "出生日期", en: "Date of Birth", type: "date" },
    { name: "city", zh: "出生城市", en: "City of Birth", type: "text" },
    { name: "country", zh: "出生国家", en: "Country of Birth", type: "text" },
    { name: "email", zh: "电子邮箱", en: "Email Address", type: "email", autoComplete: "email" },
  ] as const;

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const read = (name: string) => String(form.get(name) ?? "").trim();
    const next: NatalDraft = {
      name: read("name"), date: read("date"), city: read("city"), country: read("country"), email: read("email"),
      time: unknown ? "" : read("time"), unknown, level: read("level"),
      topics: form.getAll("topics").map(String), questions: read("questions"),
    };
    const now = new Date();
    const today = new Date(now.getTime() - now.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
    if (fields.some(({ name }) => !next[name]) || next.date > today || (!unknown && !next.time) ||
        !form.has("accurate") || !form.has("agreed")) {
      setError(true);
      return;
    }
    setError(false);
    natalDrafts[productId] = next;
    onAdd();
  }

  return (
    <form id="natal-consultation-order" onSubmit={submit} aria-labelledby="natal-consultation-title" className={styles.form}>
      <div className="grid gap-4 md:grid-cols-2">
        {fields.map(({ name, type, ...label }) => (
          <div key={name}>
            <label className="block">
              {t(label)} *
              <Input name={name} type={type} required maxLength={name === "email" ? 254 : 120}
                autoComplete={"autoComplete" in label ? label.autoComplete : undefined} defaultValue={draft?.[name]} />
            </label>
            {name === "date" && (
              <div className="mt-3 space-y-2">
                <label className="block">{t({ zh: "出生时间", en: "Time of Birth" })}
                  <Input type="time" name="time" disabled={unknown} required={!unknown} defaultValue={draft?.time} />
                </label>
                <label className={styles.consultationChoice}>
                  <input type="checkbox" checked={unknown} onChange={(e) => setUnknown(e.target.checked)} />
                  {t({ zh: "我不知道确切的出生时间。", en: "My exact birth time is unknown." })}
                </label>
              </div>
            )}
          </div>
        ))}
      </div>
      <div className="grid gap-5 md:grid-cols-2">
        <fieldset className="space-y-2 border-t border-[var(--border)] pt-3">
          <legend>{t({ zh: "你的占星知识水平", en: "Your Level of Astrology Knowledge" })}</legend>
          {levels.map((level, i) => (
            <label key={level.en} className={styles.consultationChoice}>
              <input type="radio" name="level" value={i} defaultChecked={draft ? draft.level === String(i) : i === 1} required />{t(level)}
            </label>
          ))}
        </fieldset>
        <fieldset className="space-y-2 border-t border-[var(--border)] pt-3">
          <legend>{t({ zh: "你想探索什么？", en: "What Would You Like to Explore?" })}</legend>
          <p>{t({ zh: "可以多选。", en: "Select all that apply." })}</p>
          {topics.map((topic, i) => (
            <label key={topic.en} className={styles.consultationChoice}>
              <input type="checkbox" name="topics" value={i} defaultChecked={draft?.topics.includes(String(i))} />{t(topic)}
            </label>
          ))}
        </fieldset>
      </div>
      <label className="block">{t({ zh: "其他问题（选填）", en: "Additional Questions (Optional)" })}
        <Textarea name="questions" rows={3} maxLength={4000} defaultValue={draft?.questions}
          placeholder={t({ zh: "告诉我们你想在咨询中探索什么……", en: "Tell us what you would like to explore during your consultation…" })} />
      </label>
      <label className={styles.consultationChoice}>
        <input type="checkbox" name="accurate" required />
        {t({ zh: "我确认所填写的出生资料据我所知准确。", en: "I confirm that the birth information provided is accurate to the best of my knowledge." })}
      </label>
      <label className={styles.consultationChoice}>
        <input type="checkbox" name="agreed" required />
        <span>
          {t({ zh: "我已阅读并同意 ", en: "I have read and agree to the " })}
          {policies.map((policy, i) => (
            <span key={policy.slug}>
              {i > 0 && t({ zh: "、", en: i === policies.length - 1 ? ", and " : ", " })}
              <Link href={`/policies/${policy.slug}`} target="_blank" rel="noopener" className="underline">{t(policy)}</Link>
            </span>
          ))}
        </span>
      </label>
      <p className={styles.notice}>{t({ zh: "咨询资料仅保存在本次浏览会话中，刷新后清空。", en: "Consultation details are kept in this browsing session and cleared when you refresh." })}</p>
      {error && <p role="alert">{t({ zh: "请检查必填资料及确认项。", en: "Check the required fields and confirmations." })}</p>}
      <Button type="submit">{t({ zh: "加入购物车", en: "Add to cart" })}</Button>
    </form>
  );
}
