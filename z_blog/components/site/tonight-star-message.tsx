"use client";

import Image from "next/image";
import { siteImage, siteImages } from "@/lib/site-images";
import { usePreferences } from "@/components/site/preferences-provider";

const paragraphs = [
  { zh: "也许我们从未见过面，也许你只是偶然经过这片星空。但无论是什么让你来到这里，我都想对你说：", en: "Perhaps we have never met. Perhaps you simply wandered beneath this sky by chance. Whatever brought you here, there is something I want to tell you." },
  { zh: "你不需要永远坚强，也不必时时刻刻都清楚自己应该走向哪里。", en: "You do not have to be strong all the time, or always know where you are going." },
  { zh: "人生本就充满未知。我们会相遇，也会告别；会满怀期待，也会经历失望；会在关系中寻找爱与归属，也会在现实生活中不断重新认识自己。", en: "Life is full of unknowns. We meet and say goodbye. We hope and face disappointment. We seek love and belonging in relationships, and keep getting to know ourselves in the course of everyday life." },
  { zh: "有时候，我们甚至会在漫长的岁月里，暂时忘记自己真正渴望的是什么。", en: "Sometimes, over the years, we lose sight of what we truly long for." },
  { zh: "这也是我创立 STELLARNESTS 星辰之巢的初衷。", en: "That is what led me to create STELLARNESTS." },
  { zh: "在这里，塔罗是一面映照内心的镜子，占星是一种探索自我的象征语言，而每一次关于情感、关系与人生的思考，都是一次与自己重新相遇的旅程。", en: "Here, tarot is a mirror for the inner life, and astrology is a symbolic language for exploring the self. Each time we reflect on feelings, relationships or life, we have a chance to meet ourselves again." },
  { zh: "我们不试图预言你的未来，也不替你决定人生的方向。我们更希望通过塔罗、占星、故事与自我探索，陪伴你理解自己的情绪，看见关系中的真实需求，发现那些尚未被认识的内在可能性。", en: "We do not try to predict your future or decide the direction of your life for you. Through tarot, astrology, stories and self-discovery, we hope to help you understand your emotions, recognise what you need in relationships and discover possibilities within yourself that you have yet to see." },
  { zh: "因为真正值得探索的，不仅是星辰的奥秘，更是我们自己。", en: "Because alongside the mysteries of the stars, we ourselves are worth exploring." },
  { zh: "我始终相信，无论现实生活多么复杂，每个人的内心都值得拥有一片属于自己的星空。", en: "I have always believed that however complicated life gets, everyone deserves a sky of their own within." },
  { zh: "在这里，你可以是现实中认真生活、承担责任的自己，也可以是那个充满好奇、浪漫、勇气与想象力的自己。", en: "Here, you can be the person who takes everyday life and its responsibilities seriously, and the person full of curiosity, romance, courage and imagination." },
  { zh: "你不必在两个自己之间做出选择，因为她们都是你。", en: "You do not have to choose between those two selves. They are both you." },
  { zh: "正如照片里的两个我。", en: "Like the two versions of me in the photograph." },
  { zh: "一个属于现实，一个属于星辰。", en: "One belongs to the everyday world, the other to the stars." },
  { zh: "而 STELLARNESTS，就是她们共同创造的世界。", en: "STELLARNESTS is the world they created together." },
  { zh: "我希望这里不仅是一个关于塔罗与占星的网站，更是一处可以安放好奇、思考情感、探索关系、重新认识自己的心灵栖息地。", en: "I hope this can be a place for tarot and astrology, and a home for your curiosity. A place to reflect on feelings, explore relationships and get to know yourself again." },
  { zh: "愿你在探索星辰的同时，不忘倾听自己的声音；在理解他人的同时，也学会理解自己；在面对未知的时候，依然保有独立思考的勇气与自由选择的权利。", en: "As you explore the stars, may you remember to listen to your own voice. As you understand others, may you learn to understand yourself. And as you face the unknown, may you keep the courage to think independently and the freedom to choose." },
  { zh: "如果你愿意，欢迎走进我的宇宙。", en: "If you wish, you are welcome to step into my universe." },
  { zh: "但比起邀请你走进我的世界，我更期待你能在这里，慢慢发现属于自己的世界。", en: "And what I look forward to most is seeing you slowly discover a world of your own here." },
];

export default function TonightStarMessage() {
  const { t } = usePreferences();
  const portrait = siteImages["star-message-portrait"];

  return (
    <article className="py-6 sm:py-10" aria-labelledby="star-message-title">
      <Image
        src={siteImage("star-message-hero")}
        data-brand-art
        alt=""
        width={siteImages["star-message-hero"].width}
        height={siteImages["star-message-hero"].height}
        sizes="(max-width: 1280px) 100vw, 1280px"
        priority
        className="block h-auto w-full rounded-[var(--radius-md)]"
      />
      <div className="mx-auto max-w-4xl py-8 sm:py-12">
        <header className="mb-8 space-y-3 border-b border-[var(--border)] pb-6">
          <h1 id="star-message-title" className="text-2xl sm:text-3xl">
            {t({ zh: "写给每一位来到这里的你", en: "A Letter to Every Soul Who Finds Us" })}
          </h1>
          <p className="text-lg font-semibold">{t({ zh: "A Letter to Every Soul Who Finds Us", en: "写给每一位来到这里的你" })}</p>
          <p className="font-semibold">TAROT · ASTROLOGY · SELF-DISCOVERY</p>
          <p>塔罗 · 占星 · 自我探索</p>
        </header>
        <div className="flow-root space-y-6 text-base leading-loose text-[var(--text)]">
          <Image
            src={siteImage("star-message-portrait")}
            alt={t({ zh: "手持兰花的肖像", en: "Portrait holding an orchid" })}
            width={portrait.width}
            height={portrait.height}
            className="mx-auto mb-6 h-auto w-full max-w-[293px] rounded-[var(--radius-md)] sm:float-left sm:mr-8 sm:w-[38%]"
          />
          <p className="font-bold">{t({ zh: "亲爱的陌生人：", en: "Dear stranger," })}</p>
          {paragraphs.map((copy) => <p key={copy.zh}>{t(copy)}</p>)}
          <p className="font-bold">愿你身处混沌，始终自有中心。</p>
          <p className="font-bold">AMIDST CHAOS, ALWAYS CENTERED.</p>
          <p>{t({ zh: "怀着温暖与祝福，", en: "With warmth and my best wishes," })}</p>
          <p className="font-bold">{t({ zh: "STELLARNESTS 星辰之巢创始人", en: "Founder of STELLARNESTS" })}</p>
        </div>
      </div>
    </article>
  );
}
