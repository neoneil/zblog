"use client";

import Image from "next/image";
import Link from "next/link";
import { AboutExperiences } from "@/features/contact/components/about-experiences";
import { siteImage, siteImages } from "@/lib/site-images";
import { usePreferences } from "@/components/site/preferences-provider";

export default function TonightStarMessage() {
  const { t, language } = usePreferences();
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
          <p>{t({ zh: "也许我们从未见过面，也许你只是偶然经过这片星空。", en: "Perhaps we have never met. Perhaps you simply wandered beneath this sky by chance." })}</p>
          <p>{t({ zh: "我不知道此刻的你正在经历什么。", en: "I do not know what you are going through right now." })}</p>
          <p>{t({ zh: "也许你刚刚结束一段曾经无比珍惜的关系，也许你正在为一个迟迟无法实现的梦想而努力，也许你已经习惯了照顾所有人的情绪，却很少有人认真问过你：你今天过得好吗？", en: "Perhaps a relationship you cherished has just ended. Perhaps you are working towards a dream that still feels out of reach. Perhaps you are used to looking after everyone else’s feelings, and rarely hear someone ask with genuine care how you are doing today." })}</p>

          <h2 className="text-xl sm:text-2xl">{t({ zh: "为什么创立星辰之巢？", en: "Why did I create STELLARNESTS?" })}</h2>
          <p>{t({ zh: "在人生的某些时刻，我们总会遇到难以向别人诉说的困惑。关于个人前途，关于爱情，关于失去，关于选择，关于那些没有答案的等待。", en: "At certain points in life, we find ourselves with questions that are hard to share. They may be about the road ahead, love, loss, choices, or the long wait for answers that have yet to come." })}</p>
          <p>{t({ zh: "有时候，我们并不是真的需要别人告诉我们应该怎么做。我们只是希望，有一个地方，可以让自己暂时卸下坚强。可以诚实地面对内心。可以自由地表达那些未曾说出口的话。也可以在迷茫的时候，换一个角度重新认识自己。", en: "Sometimes all we need is a place to set down the burden of being strong for a while. A place to face our feelings honestly, say what we have kept to ourselves, and see ourselves from a different angle when we feel lost." })}</p>
          <p>{t({ zh: "于是，", en: "So " })}<strong>{t({ zh: "我创造了 STELLARNESTS。STELLAR，象征浩瀚星辰。NESTS，象征温暖的归巢。", en: "I created STELLARNESTS. STELLAR evokes the vastness of the stars. NESTS evokes the warmth of coming home." })}</strong></p>

          <h2 className="text-xl sm:text-2xl">{t({ zh: "比起预测未来，我更关心你的现在。", en: "What matters to me is what you are living through now." })}</h2>
          <p><strong>{t({ zh: "作为一名塔罗师与占星师，我始终致力于哲学思考、神秘学研究与原创创作。", en: "As a tarot reader and astrologer, I have devoted myself to philosophy, the study of esoteric traditions, and original creative work." })}</strong>{t({ zh: "我所关心的，从来不只是未来如何发展，更是每一个生命如何认识自己、理解世界，并创造属于自己的未来。", en: " I care deeply about how each of us comes to know ourselves, understand the world and shape a future of our own." })}</p>
          {language === "zh" ? <p><strong>我希望通过塔罗的象征智慧、占星的探索视角与哲学思考，结合原创故事<Link className="underline underline-offset-4" href="/tarot-novel">《死神禁果：诸神的审判》</Link>、<Link className="underline underline-offset-4" href="/posts/tarot-column">《透特小熊之旅》</Link>陪伴你理解自己的情绪，认识关系中的真实需求，进行各种自我探索旅程，遇见更真实的自己。</strong></p> : <p><strong>Through tarot symbolism, astrology, philosophy and my original stories <Link className="underline underline-offset-4" href="/tarot-novel">Death’s Forbidden Apple: Judgment of the Gods</Link> and <Link className="underline underline-offset-4" href="/posts/tarot-column">Little Bear’s Thoth Journey</Link>, I hope to help you understand your feelings, recognise what you need in relationships and get to know yourself more honestly.</strong></p>}
          <p>{t({ zh: "因为有时候，我们真正需要的不是一个关于未来的预言，而是一个能够让自己重新出发的理由。", en: "Because sometimes what we need most is a reason to begin again." })}</p>

          <h2 className="text-xl sm:text-2xl">{t({ zh: "每一个故事里，都可能藏着某个曾经的你。", en: "In any story, you might recognise someone you once were." })}</h2>
          <p>{t({ zh: "在星辰之巢的原创世界里，有一只努力经营苹果园的小熊。", en: "In the world of STELLARNESTS lives a little bear who works hard to tend her apple orchard." })}</p>
          <p>{t({ zh: "她曾经因为真诚而受伤，因为信任而失望，也曾为了证明自己的价值，忘记了自己最初的梦想。", en: "Her sincerity has left her hurt, and her trust has led to disappointment. In trying to prove her worth, she once forgot what she had dreamed of to begin with." })}</p>
          <p>{t({ zh: "但她没有因为看清世界的复杂，就放弃内心的温柔。", en: "As she came to see how complicated the world could be, she held on to her gentleness." })}</p>
          <p>{t({ zh: "她开始学习如何守护自己的苹果园，如何珍惜自己的生命力量，又如何将那些曾经令她痛苦的经历，转化为创造新世界的智慧。", en: "She began to learn how to protect her orchard, care for her own strength and turn painful experiences into wisdom she could use to build a new world." })}</p>
          <p>{t({ zh: "事实上，", en: "" })}<strong>{t({ zh: "《透特小熊之旅》不仅是原创童话，也是我以自己的人生经历为创作源泉，结合78张透特塔罗牌的象征与哲学思想，讲述人性、情感、成长与自我觉醒的故事系列。", en: "Little Bear’s Thoth Journey is an original fairy-tale series drawn from my own life and the symbolism and philosophy of the 78 Thoth tarot cards. It explores human nature, emotion, growth and awakening." })}</strong></p>
          <p>{t({ zh: "而另一部原创小说", en: "My original novel " })}<strong>{t({ zh: "《死神禁果：诸神的审判》，则凝聚了我一路走来对人性、欲望、命运、自由与生命意义的思考。", en: "Death’s Forbidden Apple: Judgment of the Gods gathers what I have come to think about human nature, desire, fate, freedom and what gives life meaning." })}</strong></p>
          <p className="font-bold">{t({ zh: "它是我对自己人生经历的总结，更是一份关于生命主权的宣告：", en: "It reflects what I have learned from my own life and affirms the right to live it on my own terms." })}</p>
          <p className="font-bold">{t({ zh: "身处混沌，始终自有中心。", en: "Amidst chaos, always centred." })}</p>
          <p>{t({ zh: "两部作品源于我的人生，却不只属于我的人生。", en: "Both works grew out of my life, and there is room for your story in them too." })}</p>
          <p>{t({ zh: "也许，你也会在这些故事里，看见某个曾经的自己，理解此刻的自己，并发现未来的自己还拥有怎样的可能。", en: "Perhaps these stories will help you recognise who you once were, understand who you are today and see what may still be possible for you." })}</p>

          <h2 className="text-xl sm:text-2xl">{t({ zh: "从我的故事出发，去创造属于你的星空。", en: "Begin with my story and make a sky of your own." })}</h2>
          <p><strong>{t({ zh: "一个我，脚踏现实。另一个我，仰望星空。", en: "One part of me has both feet on the ground. Another looks up at the stars." })}</strong>{t({ zh: "她们看似不同，却从来不是彼此的对立面。因为真正的我，正是她们的相遇。", en: " They may seem different, yet it is where they meet that I find who I am." })}</p>
          <p>{t({ zh: "我相信，你的内心也住着这样的两个自己。", en: "I believe two selves like these live within you too." })}</p>
          <p>{t({ zh: "你可以是一个成熟、理性、独立的成年人，也可以是一个依然喜欢童话、仰望星空、相信美好的灵魂。", en: "You can be a mature, thoughtful, independent adult and still love fairy tales, look up at the stars and believe that good things are possible." })}</p>
          <p>{t({ zh: "你不必在她们之间做出选择。", en: "There is room for both." })}</p>
          <p>{t({ zh: "因为她们都是值得被珍惜的你。", en: "Both are part of you, and both are worth cherishing." })}</p>
          <p className="font-bold">{t({ zh: "如果你愿意，欢迎走进我的宇宙。", en: "If you wish, you are welcome to step into my universe." })}</p>
          <p>{t({ zh: "但比起邀请你永远停留在我的世界，我更期待你能够在这里，慢慢发现属于自己的星空，并能够按照自己的方式，找到感兴趣的故事、知识、体验与灵感，亲手创造属于自己的世界。", en: "What I hope most is that you will slowly discover a sky of your own here. Find the stories, ideas, experiences and inspiration that speak to you, and use them in your own way to build a world of your own." })}</p>
          <p>{t({ zh: "愿你经历世事，依然保有温柔；", en: "May all that you live through leave room for gentleness." })}</p>
          <p>{t({ zh: "愿你看清人性，依然珍惜善良；", en: "May you see people clearly and still cherish kindness." })}</p>
          <p>{t({ zh: "愿你面对未知，依然拥有选择的勇气；", en: "May you have the courage to choose when you face the unknown." })}</p>
          <p>{t({ zh: "愿你不必成为别人期待的样子，也能真诚地喜欢自己。", en: "May you genuinely like who you are, even when others expect you to be someone else." })}</p>
          <p className="font-bold">{t({ zh: "愿你身处混沌，始终自有中心。", en: "May you stay centred amidst chaos." })}</p>
          <p className="font-bold">AMIDST CHAOS, ALWAYS CENTERED.</p>
          <p className="font-bold">{t({ zh: "怀着温暖与祝福，", en: "With warmth and my best wishes," })}</p>
          <p className="font-bold">—— Emma Zhang (海龟小魔女)</p>
          <p className="font-bold">{t({ zh: "STELLARNESTS 星辰之巢创始人", en: "Founder of STELLARNESTS" })}</p>
        </div>
        <AboutExperiences />
      </div>
    </article>
  );
}
