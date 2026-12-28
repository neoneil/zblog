"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowRight, Compass, Sparkles } from "lucide-react";
import { usePreferences } from "@/components/site/preferences-provider";
import { Button, ButtonLink } from "@/components/ui/button";
import { saveQuizSoulFamily } from "@/app/community/actions";
import { scoreQuiz, type QuizResult } from "./quiz-engine.mjs";
import quiz from "./data.json";

type Progress = { answers: Record<string, number>; index: number };
type Screen = "home" | "question" | "result";
const empty: Progress = { answers: {}, index: 0 };
const storageKey = `${quiz.quiz_id}:${quiz.version}`;
const appearance = "rounded-2xl border border-[#e7c49b]/25 bg-[#1e192e] p-4 sm:p-6";

function readProgress(): Progress {
  try {
    const parsed = JSON.parse(localStorage.getItem(storageKey) ?? "null");
    if (!parsed || typeof parsed !== "object") return empty;
    const answers = Object.fromEntries(quiz.questions.flatMap(({ id }) => {
      const value = parsed.answers?.[id];
      return Number.isInteger(value) && value >= 1 && value <= 5 ? [[id, value as number]] : [];
    }));
    const index = Number.isInteger(parsed.index) ? Math.max(0, Math.min(quiz.questions.length - 1, parsed.index)) : 0;
    return { answers, index };
  } catch {
    return empty;
  }
}

export function SoulQuiz({ embedded = false }: { embedded?: boolean }) {
  const Title = embedded ? "h2" : "h1";
  const { t, language } = usePreferences();
  const zh = language === "zh";
  const [progress, setProgress] = useState(empty);
  const [ready, setReady] = useState(false);
  const [screen, setScreen] = useState<Screen>("home");
  const [result, setResult] = useState<QuizResult | null>(null);
  const [share, setShare] = useState<"none" | "copied" | "shared" | "manual">("none");
  const [sync, setSync] = useState<Awaited<ReturnType<typeof saveQuizSoulFamily>> | "saving" | null>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const question = quiz.questions[progress.index];
  const answered = Object.keys(progress.answers).length;
  const total = quiz.questions.length;
  const title = zh ? quiz.title_zh : quiz.title_en;

  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      setProgress(readProgress());
      setReady(true);
    });
    return () => cancelAnimationFrame(frame);
  }, []);
  useEffect(() => {
    if (!ready) return;
    try {
      if (Object.keys(progress.answers).length || progress.index) localStorage.setItem(storageKey, JSON.stringify(progress));
      else localStorage.removeItem(storageKey);
    } catch { /* The quiz also works without local storage. */ }
  }, [progress, ready]);
  useEffect(() => { if (screen !== "home") heading.current?.focus(); }, [screen, progress.index]);

  function clear() {
    if (!window.confirm(t({ zh: "清除本机答题进度并重新开始？", en: "Clear progress on this device and start again?" }))) return;
    setProgress(empty);
    setResult(null);
    setShare("none");
    setScreen("home");
  }

  function next() {
    if (!progress.answers[question.id]) return;
    if (progress.index < total - 1) {
      setProgress({ ...progress, index: progress.index + 1 });
      return;
    }
    const missing = quiz.questions.findIndex(({ id }) => !progress.answers[id]);
    if (missing >= 0) {
      setProgress({ ...progress, index: missing });
      return;
    }
    showResult();
  }

  async function syncFamily(code: string) {
    setSync("saving");
    try {
      setSync(await saveQuizSoulFamily(code));
    } catch {
      setSync("error");
    }
  }

  function showResult() {
    const scored = scoreQuiz(quiz, quiz.questions.map(({ id }) => ({ id, value: progress.answers[id] })));
    setResult(scored);
    void syncFamily(scored.scores[0].code);
    setShare("none");
    setScreen("result");
  }

  const top = result?.top.map((code) => quiz.archetypes.find((item) => item.code === code)!) ?? [];
  const primary = result && quiz.archetypes.find((item) => item.code === result.scores[0]?.code);
  const primaryName = primary ? (zh ? primary.name_zh : primary.name_en) : "";
  const shareText = t({
    zh: `我的星辰灵魂家族测验结果：${result?.balanced ? "多元均衡型" : primary?.name_zh} · STELLARNESTS`,
    en: `My Stellar Soul Families result: ${result?.balanced ? "Balanced profile" : primary?.name_en} · STELLARNESTS`,
  });

  async function shareResult(preferNativeShare: boolean) {
    try {
      if (preferNativeShare && navigator.share) {
        await navigator.share({ text: shareText });
        setShare("shared");
      } else {
        await navigator.clipboard.writeText(shareText);
        setShare("copied");
      }
    } catch (error) {
      if (!(error instanceof DOMException && error.name === "AbortError")) setShare("manual");
    }
  }

  return (
    <div className="mx-auto max-w-4xl rounded-3xl border border-[#e7c49b]/25 bg-[radial-gradient(ellipse_at_top,#30203f,#1e182e_75%)] p-4 text-[#f4e5d9] sm:p-8">
      <header className="mb-6">
        {!embedded && <ButtonLink href="/community" variant="ghost" size="sm">{t({ zh: "返回星辰社区", en: "Back to community" })}</ButtonLink>}
        <Title className="mt-4 text-2xl font-semibold sm:text-4xl"><Sparkles aria-hidden className="mr-2 inline-block align-baseline text-[#e7c49b]" />{title}</Title>
      </header>

      {screen === "home" && (
        <div className="space-y-5">
          <p>{t({ zh: "每一种灵魂原型，都是认识自己的另一扇窗。", en: "Each soul archetype offers another window into yourself." })}</p>
          <p className="text-sm text-[#e7c49b]">{t({ zh: "36 道题 · 约 5–8 分钟 · 免费 · 无需登录", en: "36 questions · About 5–8 minutes · Free · No sign-in required" })}</p>
          <p className="text-sm leading-relaxed">{zh ? quiz.notice_zh : quiz.notice_en}</p>
          <p className="text-sm">{t({ zh: "答题进度只保存在当前浏览器。已登录会员的第一位原型会同步到社区资料。", en: "Your progress stays in this browser. If you are signed in, your top archetype is saved to your community profile." })}</p>
          <div className="flex flex-wrap gap-3">
            <Button disabled={!ready} onClick={() => answered === total ? showResult() : setScreen("question")}>{answered === total ? t({ zh: "查看结果", en: "See results" }) : answered ? t({ zh: "继续测验", en: "Continue quiz" }) : t({ zh: "开始探索", en: "Begin exploration" })}<ArrowRight aria-hidden size={16} className="ml-2" /></Button>
            {answered > 0 && <Button variant="secondary" onClick={clear}>{t({ zh: "清除进度", en: "Clear progress" })}</Button>}
          </div>
          {!embedded && <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
            {quiz.archetypes.map((a) => <li key={a.code} className={appearance}><h2 className="text-sm font-semibold">{zh ? a.name_zh : a.name_en}</h2><p className="mt-1 text-xs">{zh ? a.theme_zh : a.theme_en}</p></li>)}
          </ul>}
        </div>
      )}

      {screen === "question" && (
        <section className="space-y-5">
          <p role="status" className="text-sm">{t({ zh: `第 ${progress.index + 1} / ${total} 题 · 已答 ${answered} 题`, en: `Question ${progress.index + 1} of ${total} · ${answered} answered` })}</p>
          <progress className="block w-full accent-[#e7c49b]" value={answered} max={total} aria-label={t({ zh: "答题进度", en: "Answer progress" })} />
          <h2 ref={heading} tabIndex={-1} id="soul-quiz-question" className="text-xl font-semibold leading-relaxed sm:text-2xl">{zh ? question.text_zh : question.text_en}</h2>
          <p className="text-sm">{t({ zh: "请按你最近真实的生活习惯作答。", en: "Answer based on your recent habits in everyday life." })}</p>
          <fieldset aria-labelledby="soul-quiz-question" className="grid min-w-0 gap-2">
            {quiz.scale.map((option) => (
              <label key={option.value} className="flex min-h-11 cursor-pointer items-center gap-3 rounded-xl border border-[#e7c49b]/30 px-3 py-2 has-[:checked]:border-[#e7c49b] has-[:checked]:bg-[#493454] has-[:focus-visible]:outline has-[:focus-visible]:outline-2">
                <input type="radio" name={question.id} checked={progress.answers[question.id] === option.value} className="shrink-0 accent-[#e7c49b]"
                  onChange={() => setProgress({ ...progress, answers: { ...progress.answers, [question.id]: option.value } })} />
                {t(option)}
              </label>
            ))}
          </fieldset>
          <div className="flex flex-wrap gap-2">
            <Button variant="secondary" disabled={progress.index === 0} onClick={() => setProgress({ ...progress, index: progress.index - 1 })}>{t({ zh: "上一题", en: "Previous question" })}</Button>
            <Button disabled={!progress.answers[question.id]} onClick={next}>{progress.index < total - 1 ? t({ zh: "下一题", en: "Next question" }) : t({ zh: "查看结果", en: "See results" })}</Button>
            <Button variant="ghost" onClick={() => setScreen("home")}>{t({ zh: "暂时退出", en: "Pause quiz" })}</Button>
            <Button variant="ghost" onClick={clear}>{t({ zh: "清除答案", en: "Clear answers" })}</Button>
          </div>
        </section>
      )}

      {screen === "result" && result && (
        <section className="space-y-5">
          <h2 ref={heading} tabIndex={-1} className="text-2xl font-semibold">{t({ zh: `主要原型：${primaryName}`, en: `Leading archetype: ${primaryName}` })}</h2>
          {result.balanced && <p>{t({ zh: "本次测验的各项倾向较为均衡。", en: "Your scores show a balanced profile." })}</p>}
          {sync && <p role="status" className="text-sm text-[#e7c49b]">{t({
            saving: { zh: "正在同步灵魂家族…", en: "Saving your soul family…" },
            public: { zh: "已同步到社区资料，可以按这个家族找到你。", en: "Saved to your profile. Members can find you by this family." },
            private: { zh: "已同步到社区资料。公开资料后才会出现在筛选结果中。", en: "Saved to your profile. You will appear in filters when your profile is public." },
            profile: { zh: "请先在星辰社区创建并保存资料，再同步灵魂家族。", en: "Create and save your community profile first, then sync your soul family." },
            login: { zh: "登录后再次查看结果，即可同步到社区资料。", en: "Sign in and reopen your result to sync it to your community profile." },
            error: { zh: "暂时无法同步灵魂家族，请重试。", en: "Your soul family could not be saved. Please try again." },
          }[sync])}</p>}
          {primary && (sync === "error" || sync === "profile") && <Button variant="secondary" onClick={() => void syncFamily(primary.code)}>{t({ zh: "重新同步", en: "Sync again" })}</Button>}
          {primary && sync === "public" && <ButtonLink href={`/community?family=${primary.code}#community-members`} variant="secondary">{t({ zh: `查看${primaryName}家族成员`, en: `See members of the ${primaryName} family` })}</ButtonLink>}
          <p className="text-sm leading-relaxed">{t({ zh: "指数来自本次作答，用于比较你的当前倾向，不代表概率或心理测评结果。", en: "Scores compare the tendencies reflected in your answers. They are not probabilities or psychological assessment results." })}</p>
          <div className={appearance}>
            <h3 className="mb-3 text-lg font-semibold">{t({ zh: "十二项倾向指数", en: "Twelve tendency scores" })}</h3>
            <dl className="space-y-2">
              {result.scores.map((score) => {
                const a = quiz.archetypes.find(({ code }) => code === score.code)!;
                return <div key={score.code} className="grid grid-cols-[minmax(0,7rem)_minmax(0,1fr)_3ch] items-center gap-2 text-sm">
                  <dt>{zh ? a.name_zh : a.name_en}</dt>
                  <dd aria-hidden className="h-2 rounded-full bg-[#392d49]"><span style={{ width: `${score.index}%` }} className="block h-full rounded-full bg-[#e7c49b]" /></dd>
                  <dd className="text-right tabular-nums">{score.index}</dd>
                </div>;
              })}
            </dl>
          </div>
          {(result.balanced ? quiz.archetypes : top).map((a) => (
            <details key={a.code} open={a.code === primary?.code} className={appearance}>
              <summary className="cursor-pointer font-semibold">{zh ? a.name_zh : a.name_en} · {zh ? a.theme_zh : a.theme_en}</summary>
              <div className="mt-3 space-y-3">
                <p>{zh ? a.description_zh : a.description_en}</p>
                <dl className="space-y-3 leading-relaxed">
                  {[
                    [{ zh: "潜在优势", en: "Potential strengths" }, a.strengths_zh, a.strengths_en],
                    [{ zh: "值得留意", en: "What to notice" }, a.watchouts_zh, a.watchouts_en],
                    [{ zh: "今日微行动", en: "A small action" }, a.action_zh, a.action_en],
                    [{ zh: "自我提问", en: "Reflection question" }, a.reflection_zh, a.reflection_en],
                    [{ zh: "星语提醒", en: "A word from the stars" }, a.mantra_zh, a.mantra_en],
                    [{ zh: "推荐探索", en: "Suggested exploration" }, a.recommendation_zh, a.recommendation_en],
                  ].map(([label, cn, en]) => <div key={String(cn)}><dt className="font-semibold text-[#e7c49b]">{t(label as { zh: string; en: string })}</dt><dd>{zh ? String(cn) : String(en)}</dd></div>)}
                </dl>
              </div>
            </details>
          ))}
          <div className="flex flex-wrap gap-2">
            <Button onClick={() => void shareResult(false)}>{t({ zh: "复制简短结果", en: "Copy short result" })}</Button>
            <Button variant="secondary" onClick={() => void shareResult(true)}>{t({ zh: "分享结果", en: "Share result" })}</Button>
            <Button variant="secondary" onClick={() => { setProgress({ ...progress, index: 0 }); setScreen("question"); }}>{t({ zh: "回看答案", en: "Review answers" })}</Button>
            <Button variant="ghost" onClick={clear}>{t({ zh: "清除并重新开始", en: "Clear and start again" })}</Button>
            <ButtonLink href={embedded ? "#soul-family-cards" : "/community#soul-family-cards"} variant="secondary"><Compass aria-hidden size={16} className="mr-2" />{t({ zh: "浏览社区家族", en: "Browse families in the community" })}</ButtonLink>
          </div>
          {share === "copied" && <p role="status">{t({ zh: "已复制。", en: "Copied." })}</p>}
          {share === "shared" && <p role="status">{t({ zh: "已分享。", en: "Shared." })}</p>}
          {share === "manual" && <label className="block text-sm">{t({ zh: "请选择并复制这段文字。", en: "Select and copy this text." })}<textarea className="mt-2 block w-full rounded-lg bg-[var(--card)] p-2" readOnly value={shareText} onFocus={(event) => event.target.select()} /></label>}
        </section>
      )}
    </div>
  );
}
