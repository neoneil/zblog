"use client";

import Image from "next/image";
import { siteImage, siteImages } from "@/lib/site-images";
import Link from "next/link";
import {
  useEffect,
  useId,
  useRef,
  useState,
  type ReactNode,
  type PointerEvent,
} from "react";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  BookOpen,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import Container from "@/components/site/container";
import { usePreferences } from "@/components/site/preferences-provider";
import { Button, ButtonLink, buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import type { NovelChapter } from "../lib/chapters";
import type { NovelComment } from "../lib/comments";
import {
  acts,
  appleLore,
  guardians,
  guardianIntroduction,
  novelTitle,
  protagonists,
  synopsis,
  trials,
  type NovelCopy,
  type PlannedChapter,
} from "../lib/novel-world";
import ReaderComments from "./reader-comments";
import styles from "./novel-world.module.css";
import homeCardStyles from "@/components/site/home-tarot-portals.module.css";

function useNovelText() {
  const { language, t } = usePreferences();
  return { language, t, text: (zh: string, en: string) => t({ zh, en }) };
}

function Paragraphs({ value, emphasis = false }: { value: NovelCopy; emphasis?: boolean }) {
  const { t } = useNovelText();
  return (
    <div className={styles.prose}>
      {t(value)
        .split(/\n\s*\n/)
        .filter(Boolean)
        .map((p, i) => (
          <p key={i}>{emphasis
            ? p.split(/\*\*([^*]+)\*\*/).map((part, index) =>
                index % 2 ? <strong key={index}>{part}</strong> : part,
              )
            : p}</p>
        ))}
    </div>
  );
}

function WorldFrame({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLElement>(null);
  const { text } = useNovelText();
  const tooltipId = useId();
  useEffect(() => {
    const root = ref.current;
    if (
      !root ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
      !("IntersectionObserver" in window)
    )
      return;
    root.dataset.animate = "true";
    const observer = new IntersectionObserver(
      (entries) =>
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            (entry.target as HTMLElement).dataset.revealed = "true";
            observer.unobserve(entry.target);
          }
        }),
      { threshold: 0.03 },
    );
    root
      .querySelectorAll("[data-reveal]")
      .forEach((section) => observer.observe(section));
    return () => {
      observer.disconnect();
      delete root.dataset.animate;
    };
  }, []);
  return (
    <main ref={ref} className={styles.world}>
      <Container>{children}</Container>
      <ButtonLink
        href="/tarot-novel#novel-directory"
        variant="ghost"
        size="icon"
        className={styles.backToDirectory}
        aria-label={text("返回目录", "Back to directory")}
        aria-describedby={tooltipId}
      >
        <ArrowUp size={22} aria-hidden="true" />
        <span id={tooltipId} role="tooltip" className={styles.directoryTooltip}>
          {text("返回目录", "Back to directory")}
        </span>
      </ButtonLink>
    </main>
  );
}

function Art({
  src,
  label,
  priority = false,
}: {
  src: string;
  label: NovelCopy;
  priority?: boolean;
}) {
  const { t } = useNovelText();
  return (
    <figure className={styles.art}>
      <Image
        src={src}
        alt={t(label)}
        width={1200}
        height={680}
        sizes="(max-width: 1200px) 100vw, 1152px"
        priority={priority}
      />
    </figure>
  );
}

function Heading({
  title,
  subtitle,
}: {
  title: NovelCopy;
  subtitle?: NovelCopy;
}) {
  const { t } = useNovelText();
  return (
    <header className={styles.sectionHeading}>
      <h2>{t(title)}</h2>
      {subtitle && <p>{t(subtitle)}</p>}
    </header>
  );
}

function tilt(event: PointerEvent<HTMLElement>) {
  if (
    event.pointerType !== "mouse" ||
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  )
    return;
  const box = event.currentTarget.getBoundingClientRect();
  event.currentTarget.style.setProperty(
    "--tilt-x",
    `${((event.clientY - box.top) / box.height - 0.5) * -5}deg`,
  );
  event.currentTarget.style.setProperty(
    "--tilt-y",
    `${((event.clientX - box.left) / box.width - 0.5) * 5}deg`,
  );
}
function resetTilt(event: PointerEvent<HTMLElement>) {
  event.currentTarget.style.removeProperty("--tilt-x");
  event.currentTarget.style.removeProperty("--tilt-y");
}

function ChapterDirectory({
  chapters,
  initialAct = 1,
}: {
  chapters: NovelChapter[];
  initialAct?: number;
}) {
  const { t, text } = useNovelText();
  const [actNumber, setActNumber] = useState(initialAct);
  const currentAct = acts.find((act) => act.number === actNumber) ?? acts[0];
  return (
    <section id="chapters" className={styles.section} data-reveal>
      <Heading
        title={{
          zh: "故事进度 · 五幕五十章",
          en: "Story Progress · Five Acts, Fifty Chapters",
        }}
        subtitle={{
          zh: "循着七颗星辰，走向诸神的审判。",
          en: "Follow seven stars toward the judgment of the gods.",
        }}
      />
      <div
        className={styles.actTabs}
        role="group"
        aria-label={text("选择分幕", "Choose an act")}
      >
        {acts.map((act) => (
          <Button
            key={act.number}
            variant={act.number === actNumber ? "secondary" : "ghost"}
            aria-pressed={act.number === actNumber}
            onClick={() => setActNumber(act.number)}
          >
            {t(act.name)}
          </Button>
        ))}
      </div>
      <div className={styles.chapterLayout}>
        <Card className={styles.preview} data-act-preview={currentAct.number}>
          <CardContent className="p-0">
            <div className={styles.previewInner}>
              <Image
                src={currentAct.image}
                alt={t(currentAct.name)}
                width={1200}
                height={680}
                className={styles.previewImage}
                sizes="(min-width: 1024px) 78vw, 100vw"
              />
              <div className={styles.previewCopy}>
                <span className={styles.eyebrow}>
                  {text(
                    `第 ${currentAct.chapters[0].number}–${currentAct.chapters.at(-1)!.number} 章`,
                    `Chapters ${currentAct.chapters[0].number}–${currentAct.chapters.at(-1)!.number}`,
                  )}
                </span>
                <h3>{t(currentAct.name)}</h3>
                <p data-act-summary className={styles.actSummary}>
                  {t(currentAct.content)}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
        <div
          className={styles.chapterList}
          aria-label={text("章节目录", "Chapter directory")}
        >
          {currentAct.chapters.map((item) => {
            const published = chapters.find(
              (row) => row.chapter_number === item.number,
            );
            return (
              <ButtonLink
                key={item.number}
                href={`/tarot-novel/${published?.slug ?? item.slug}`}
                data-chapter-number={item.number}
                className={styles.chapterButton}
                variant="ghost"
              >
                <span>{String(item.number).padStart(2, "0")}</span>
                <span>{t(item.title)}</span>
                {published && (
                  <BookOpen
                    size={14}
                    aria-label={text("已发布", "Published")}
                  />
                )}
              </ButtonLink>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export function NovelLanding({
  chapters,
  comments,
  isAdmin,
}: {
  chapters: NovelChapter[];
  comments: NovelComment[];
  isAdmin: boolean;
}) {
  const { t, text, language } = useNovelText();
  const tarotHref = `/thoth-tarot?lang=${language}`;
  const tarotCast = [
    ["0", "愚者", "Fool", "星尘旅人", "The Stardust Wanderer"],
    ["I", "魔术师", "Magus", "水星守护者", "Mercury Guardian"],
    ["II", "女祭司", "Priestess", "北极星白雪公主", "Polaris / Snow White"],
    ["III", "皇后", "Empress", "金星守护者", "Venus Guardian"],
    ["IV", "皇帝", "Emperor", "赤焰帝王", "The Crimson Emperor"],
    ["V", "教皇", "Hierophant", "圣殿大祭司", "The High Hierophant"],
    ["VI", "恋人", "Lovers", "双魂神使", "The Twin-Souled Oracle"],
    ["VII", "战车", "Chariot", "星界骑士", "The Celestial Knight"],
    ["VIII", "调整", "Adjustment", "天平审判官", "The Keeper of Balance"],
    ["IX", "隐士", "Hermit", "无名先知", "The Nameless Oracle"],
    ["X", "命运", "Fortune", "木星守护者", "Jupiter Guardian"],
    ["XI", "欲", "Lust", "狮心女王", "The Lionheart Queen"],
    ["XII", "倒吊人", "Hanged Man", "永眠的献祭者", "The Eternal Sacrifice"],
    ["XIII", "死神", "Death", "海王星死神", "Neptune / Death"],
    ["XIV", "艺术", "Art", "炼金术女王", "The Alchemical Queen"],
    ["XV", "恶魔", "Devil", "冥王星恶魔", "Pluto / The Devil"],
    ["XVI", "高塔", "Tower", "火星守护者", "Mars Guardian"],
    ["XVII", "星星", "Star", "天界叛逆者", "The Celestial Rebel"],
    ["XVIII", "月亮", "Moon", "月亮守护者", "Moon Guardian"],
    ["XIX", "太阳", "Sun", "太阳守护者", "Sun Guardian"],
    ["XX", "永劫", "Aeon", "新纪元之子", "The Child of the New Aeon"],
    ["XXI", "宇宙", "Universe", "土星守护者", "Saturn Guardian"],
  ];
  const slides = [
    {
      src: siteImage("novel-snow-white"),
      alt: text("白雪公主、禁果与死亡的星辰世界", "Snow White, the forbidden apple, and a celestial world of death"),
    },
    {
      src: "/novel/image3.png",
      alt: text("星辰神权体系的十一位核心人物", "The eleven central figures of the celestial order"),
    },
    {
      src: "/novel/image4.png",
      alt: text("白雪公主的七位星辰守护者", "Snow White’s seven celestial guardians"),
    },
  ];
  const [slide, setSlide] = useState({ current: 0, previous: -1 });
  const [carouselFocused, setCarouselFocused] = useState(false);

  function changeSlide(direction: number) {
    setSlide(({ current }) => ({
      current: (current + direction + slides.length) % slides.length,
      previous: current,
    }));
  }

  useEffect(() => {
    if (carouselFocused || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = window.setTimeout(() => {
      setSlide({ current: (slide.current + 1) % slides.length, previous: slide.current });
    }, 4000);
    return () => window.clearTimeout(timer);
  }, [slide, carouselFocused, slides.length]);

  const introduction = (
    <section className={styles.hero} aria-label={text("小说封面轮播", "Novel cover carousel")}>
      <div className={styles.heroMedia} onFocus={(event) => setCarouselFocused(event.target.matches(":focus-visible"))}
        onBlur={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget)) setCarouselFocused(false);
        }}>
        <div className={styles.heroSlides} data-transition={slide.previous >= 0 ? "fade" : undefined}>
          {slides.map(({ src, alt }, index) => (
            <div key={src} className={styles.heroSlide} data-cover={index === 0}
              data-slide={index === slide.current ? "current" : index === slide.previous ? "previous" : "hidden"}
              aria-hidden={index !== slide.current}>
              <Image src={src} data-brand-art={index === 0 ? true : undefined} alt={alt} fill
                sizes="(max-width: 1200px) 100vw, 1152px" priority={index === 0}
                loading={index === 0 ? undefined : "eager"} />
            </div>
          ))}
        </div>
        <button type="button" className={`${styles.heroArrow} ${styles.heroPrev}`} onClick={() => changeSlide(-1)}
          aria-label={text("上一张图片", "Previous slide")}>
          <ChevronLeft size={22} aria-hidden="true" />
        </button>
        <button type="button" className={`${styles.heroArrow} ${styles.heroNext}`} onClick={() => changeSlide(1)}
          aria-label={text("下一张图片", "Next slide")}>
          <ChevronRight size={22} aria-hidden="true" />
        </button>
        <div className={styles.scan} aria-hidden="true" />
        <div className={styles.heroOverlay} aria-hidden="true" />
        <header className={styles.heroCopy}>
          <span className={styles.eyebrow}>
            {text(
              "星尘物语 · STELLARNESTS 原创小说",
              "STARDUST STORIES · A STELLARNESTS ORIGINAL",
            )}
          </span>
          <h1>{t(novelTitle)}</h1>
          <p>
            {text(
              "七颗星辰，一位失落的神明，一颗足以终结诸神统治的禁果。",
              "Seven stars. One lost goddess. A forbidden apple that could end the reign of the gods.",
            )}
          </p>
        </header>
      </div>
    </section>
  );
  return (
    <WorldFrame>
      {introduction}
      <nav
        id="novel-directory"
        tabIndex={-1}
        className={styles.jumpNav}
        aria-label={text("小说导览", "Novel navigation")}
      >
        {[
          ["chapters", "章节目录", "Chapters"],
          ["synopsis", "故事概要", "Synopsis"],
          ["characters", "核心人物", "Characters"],
          ["astrology", "七星守护者", "Guardians"],
          ["trials", "命运试炼", "Trials"],
          ["forbidden-apple", "禁果之谜", "The Apple"],
        ].map(([id, zh, en]) => (
          <ButtonLink href={`#${id}`} key={id} variant="secondary" size="lg" className={styles.jumpLink}>
            {text(zh, en)}
          </ButtonLink>
        ))}
      </nav>
      <ChapterDirectory chapters={chapters} />
      <section id="synopsis" className={styles.section} data-reveal>
        <div className={styles.synopsisArtwork}>
          <Image
            src={siteImage("novel-polaris")}
            data-brand-art
            alt={text("北极星与星辰命运图", "Polaris and the celestial chart of destiny")}
            width={siteImages["novel-polaris"].width}
            height={siteImages["novel-polaris"].height}
            sizes="(max-width: 1200px) 100vw, 1152px"
          />
          <div className={styles.synopsisCopy}>
            <p className={styles.synopsisEyebrow}>
              {text("北极星 · 指引之星", "POLARIS · THE GUIDING STAR")}
            </p>
            <p className={styles.synopsisBrand}>
              {text("星辰之巢", "STELLARNESTS")}
            </p>
            <p className={styles.synopsisMotto}>
              {text("身处混沌，始终自有中心。", "Amidst Chaos, Always Centered.")}
            </p>
            <h2 className={styles.synopsisTitle} lang={language}>
              {text("一个童话背后，未曾结束的审判", "Behind a Fairy Tale, a Judgment That Never Ended")}
            </h2>
          </div>
        </div>
        <div className={styles.synopsis}>
          <p className={styles.lead}>
            {text(
              "这一次，白雪公主不会等待王子的吻。",
              "This time, Snow White will not wait for a prince's kiss.",
            )}
          </p>
          <Paragraphs value={synopsis} />
        </div>
      </section>
      <div className={styles.celestialOrderIntro}>
        <Heading
          title={{ zh: "星辰神权体系", en: "Astrology · The Celestial Order" }}
          subtitle={{
            zh: "北极星、七大古典行星与三大外行星，交织成 STELLARNESTS 的星辰世界。",
            en: "Polaris, seven classical planets, and three outer planets form the celestial world of STELLARNESTS.",
          }}
        />
      </div>
      <section id="characters" className={styles.section}>
        <Heading
          title={{ zh: "四大星辰命运核心人物档案", en: "Four Celestial Destinies · Character Archives" }}
        />
        <div className={styles.protagonists}>
          {protagonists.map((person) => (
            <article
              key={person.name.en}
              className={styles.profile}
              data-reveal
            >
              <div className={styles.portrait}>
                <Image
                  src={person.image}
                  alt={t(person.name)}
                  width={600}
                  height={900}
                  sizes="(max-width: 767px) 90vw, 340px"
                />
              </div>
              <div className={styles.profileCopy}>
                <h2>{t(person.name)}</h2>
                <p className={styles.symbol}>{t(person.symbol)}</p>
                <details className={styles.disclosure}>
                  <summary className={styles.profileStoryButton}>
                    <span>{text("人物故事与权能", "Story and powers")}</span>
                    <span className={`${buttonVariants({ variant: "primary", size: "sm" })} ${homeCardStyles.action} ${styles.goldAction} ${styles.profileStoryAction}`} aria-hidden="true">
                      <span className={styles.profileStoryExpand}>{text("点击展开", "Click to expand")}</span>
                      <span className={styles.profileStoryCollapse}>{text("点击收起", "Click to collapse")}</span>
                      <ChevronDown size={16} />
                    </span>
                  </summary>
                  <p className={styles.symbol}>
                    {text("小说权能", "Fictional powers")} · {t(person.powers)}
                  </p>
                  <Paragraphs value={person.content} emphasis />
                </details>
                <h3>{text("人物成长弧线", "Character growth arc")}</h3>
                <ol className={styles.arc}>
                  {person.arc.map((stage, i) => (
                    <li key={i}>
                      <span>{String(i + 1).padStart(2, "0")}</span>
                      <p>{t(stage)}</p>
                    </li>
                  ))}
                </ol>
              </div>
            </article>
          ))}
        </div>
      </section>
      <section id="astrology" className={styles.section} data-reveal>
        <Heading title={{
          zh: "七个小矮人 · 七大古典行星 · 七星守护者",
          en: "The Seven Dwarfs · Seven Classical Planets · Seven Guardians",
        }} />
        <p className={styles.intro}>{t(guardianIntroduction)}</p>
        <div className={styles.guardianGrid}>
          {guardians.map((person) => (
            <Card
              className={styles.characterCard}
              key={person.name.en}
              onPointerMove={tilt}
              onPointerLeave={resetTilt}
            >
              <div className={styles.characterImage}>
                <Image
                  src={person.image}
                  alt={t(person.name)}
                  width={600}
                  height={900}
                  sizes="(max-width: 639px) 90vw, (max-width: 1023px) 45vw, 280px"
                />
              </div>
              <CardContent className="p-5">
                <h3>{t(person.name)}</h3>
                <p>{t(person.content)}</p>
              </CardContent>
            </Card>
          ))}
        </div>
        <ButtonLink href="/astrology-readings" variant="primary" size="sm" className={`${homeCardStyles.action} ${styles.goldAction}`}>
          {text("探索星辰命盘", "Explore your birth chart")}
          <ChevronRight size={16} aria-hidden />
        </ButtonLink>
      </section>
      <section id="trials" className={styles.section} data-reveal>
        <Heading
          title={{ zh: "十一场试炼 · 十一项命运选择", en: "Eleven Trials · Eleven Choices of Fate" }}
          subtitle={{
            zh: "七星解决她能不能审判；十一场试炼回答她有没有资格审判。力量不意味着有权替世界作出所有选择。",
            en: "The seven stars determine whether she can judge. Eleven trials determine whether she is worthy to do so. The power to change the world does not confer the right to choose for it.",
          }}
        />
        <div className={styles.trialGrid}>
          {trials.map((trial, i) => (
            <Card
              key={trial.name.en}
              className={styles.trialCard}
              onPointerMove={tilt}
              onPointerLeave={resetTilt}
            >
              <div className={styles.trialImage}>
                <Image
                  src={trial.image}
                  alt={t(trial.name)}
                  width={600}
                  height={900}
                  sizes="(min-width: 1440px) 310px, (min-width: 1024px) 25vw, (min-width: 640px) 50vw, 90vw"
                />
              </div>
              <CardContent className="p-5">
                <span className={styles.eyebrow}>
                  {text(`第 ${i + 1} 场`, `Trial ${i + 1}`)} · {t(trial.place)}
                </span>
                <h3>{t(trial.name)}</h3>
                <p className={styles.symbol}>{t(trial.symbol)}</p>
                <div className={styles.trialStory}>
                  <h4>{text("试炼故事", "Trial story")}</h4>
                  <p>{t(trial.content)}</p>
                </div>
                <blockquote>{t(trial.lesson)}</blockquote>
                <p className={styles.status}>
                  {text("试炼印记", "Trial mark")} · {t(trial.token)}
                </p>
                <Link
                  href={`/tarot-novel/chapter-${trial.chapter}`}
                  className={styles.linkText}
                >
                  {text(
                    `第 ${trial.chapter} 章完成`,
                    `Completed in chapter ${trial.chapter}`,
                  )}
                  <ArrowRight size={15} />
                </Link>
              </CardContent>
            </Card>
          ))}
        </div>
        <Heading
          title={{
            zh: "塔罗 · 人物命运原型",
            en: "Tarot · Archetypes of Destiny",
          }}
          subtitle={{
            zh: "二十二张大阿尔卡纳，对应二十二位核心角色。",
            en: "Twenty-two Major Arcana. Twenty-two central characters.",
          }}
        />
        <div className={styles.arcanaGrid}>
          {tarotCast.map(([number, zh, en, nameZh, nameEn]) => (
            <Link href={tarotHref} key={number} className={styles.arcana}>
              <span>{number}</span>
              <div>
                <h3>{text(zh, en)}</h3>
                <p>{text(nameZh, nameEn)}</p>
              </div>
              <ArrowRight size={14} />
            </Link>
          ))}
        </div>
        <ButtonLink href={tarotHref} variant="primary" size="sm" className={`${homeCardStyles.action} ${styles.goldAction} mt-6`}>
          {text("探索透特塔罗原型", "Explore Thoth Tarot archetypes")}
          <ChevronRight size={16} aria-hidden />
        </ButtonLink>
      </section>
      <section id="forbidden-apple" className={styles.section} data-reveal>
        <Heading
          title={{
            zh: "禁果衍生系列 · 原初审判禁果",
            en: "The Forbidden Apple · The Original Judgment",
          }}
        />
        <div className={styles.appleLayout}>
          <Image
            src="/novel/image10.jpeg"
            alt={text(
              "黑色绸缎上的红色禁果",
              "A red forbidden apple on black silk",
            )}
            width={445}
            height={352}
            sizes="(max-width: 767px) 100vw, 400px"
          />
          <div>
            <Paragraphs value={appleLore} emphasis />
            <ButtonLink href="/services" variant="primary" size="sm" className={`${homeCardStyles.action} ${styles.goldAction}`}>
              {text("探索奥秘商店", "Explore the Arcane Shop")}
              <ChevronRight size={16} aria-hidden />
            </ButtonLink>
          </div>
        </div>
      </section>
      <section className={`${styles.section} ${styles.ending}`} data-reveal>
        <Heading
          title={{ zh: "星尘物语", en: "Stardust Stories" }}
        />
        <h3>{text("四种信仰，一颗禁果，一场跨越千年的审判", "Four Beliefs. One Forbidden Apple. A Judgment Across Millennia.")}</h3>
        {language === "zh" && (
          <p lang="en"><em>Four Beliefs. One Forbidden Apple. A Judgment Across Millennia.</em></p>
        )}
        <div className={styles.prose}>
          <p>{text(
            "最后的女神，寻找被遗忘的真相；古老的死神，执行无法违背的契约；深渊的恶魔，以欲望操纵自由；被放逐的叛逆者，誓要打破一切神权。他们曾是敌人、盟友、审判者与背叛者，如今，却因一颗被诅咒的禁果，再次走进同一场命运的棋局。",
            "The last goddess seeks a forgotten truth. The ancient god of death enforces a pact he cannot break. The Devil of the abyss twists freedom through desire. The exiled rebel vows to tear down all divine authority. Once enemies, allies, judges and betrayers, they find themselves drawn back into the same game of fate by a single cursed apple.",
          )}</p>
          <p>{text(
            "七位星辰守护者即将苏醒，十一场命运试炼等待开启，二十二张古老的塔罗牌，隐藏着一段被遗忘的神界历史。当星辰重新排列，当禁果再次成熟，当诸神审判之门缓缓开启，他们终将发现，那场持续千年的审判，从未真正结束。",
            "Seven celestial guardians are about to awaken. Eleven trials of fate lie ahead. Twenty-two ancient tarot cards conceal a forgotten chapter in the history of the gods. When the stars realign, the forbidden apple ripens again, and the gates of divine judgment slowly open, they will discover that the judgment begun a thousand years ago never truly ended.",
          )}</p>
          <p>{text(
            "谁才是真正的敌人？谁又是这场千年阴谋的设计者？最后的女神，或许既是终结一切阴谋的希望，也是开启终极审判的最后一把钥匙。而她最终需要决定的，不仅是自己的命运，更是这个世界是否还需要神明。",
            "Who is the true enemy? Who devised this thousand-year conspiracy? The last goddess may be both the hope of ending it and the final key to the ultimate judgment. She must decide her own fate and whether this world still needs gods.",
          )}</p>
          <p><strong>{text(
            "当命运成为牢笼，当自由成为禁忌，谁敢成为第一个打破规则的人？",
            "When fate becomes a cage and freedom becomes forbidden, who will dare to be the first to break the rules?",
          )}</strong></p>
          <p>{text(
            "星辰尚未归位，禁果尚未成熟。故事远未结束，而真正的审判，才刚刚开始……",
            "The stars have yet to return to their places, and the forbidden apple has yet to ripen. The story is far from over, and the true judgment has only just begun…",
          )}</p>
        </div>
        <div className={styles.actions}>
          <ButtonLink href="#chapters" variant="secondary">
            {text("打开章节目录", "Open the chapters")}
            <BookOpen size={16} />
          </ButtonLink>
          <ButtonLink href="/#home-newsletter" variant="ghost">
            {text("订阅星辰来信", "Letters from the Stars")}
            <ArrowRight size={16} />
          </ButtonLink>
        </div>
        <p className={styles.caption}>
          {text(
            "小说中的行星权能与塔罗对应为虚构世界设定。",
            "Planetary powers and tarot correspondences on this page belong to a fictional world.",
          )}
        </p>
      </section>
      <section className={styles.section}>
        <ReaderComments comments={comments} isAdmin={isAdmin} />
      </section>
    </WorldFrame>
  );
}

export function NovelAct({
  number,
  chapters,
}: {
  number: number;
  chapters: NovelChapter[];
}) {
  const { t, text, language } = useNovelText();
  const act = acts[number - 1];
  return (
    <WorldFrame>
      <div className={styles.back}>
        <ButtonLink href="/tarot-novel#acts" variant="ghost">
          <ArrowLeft size={16} />
          {text("返回星尘物语", "Back to Stardust Stories")}
        </ButtonLink>
      </div>
      <header className={styles.actHeader}>
        <span className={styles.eyebrow}>{t(novelTitle)}</span>
        <h1>{t(act.name)}</h1>
        <p>{t(act.content)}</p>
      </header>
      <Art src={act.image} label={act.name} priority />
      <section className={styles.section}>
        <h2>{text("本幕章节", "Chapters in this act")}</h2>
        <div className={styles.outlineList}>
          {act.chapters.map((item) => {
            const published = chapters.find(
              (row) => row.chapter_number === item.number,
            );
            return (
              <Link
                key={item.number}
                className={styles.outlineLink}
                href={`/tarot-novel/${published?.slug ?? item.slug}`}
              >
                <span className={styles.chapterNumber}>
                  {String(item.number).padStart(2, "0")}
                </span>
                <div>
                  <h3>
                    {published
                      ? published[`subtitle_${language}`]
                      : t(item.title)}
                  </h3>
                  <p>{t(item.summary)}</p>
                  <span className={styles.status}>
                    {published
                      ? text("已发布", "Published")
                      : text(
                          "章节规划 · 正文待更新",
                          "Chapter outline · Story coming soon",
                        )}
                  </span>
                </div>
                <ArrowRight size={20} />
              </Link>
            );
          })}
        </div>
        <div className={styles.actions}>
          {number > 1 && (
            <ButtonLink
              href={`/tarot-novel/acts/act-${number - 1}`}
              variant="ghost"
            >
              <ArrowLeft size={16} />
              {text("上一幕", "Previous act")}
            </ButtonLink>
          )}
          {number < 5 && (
            <ButtonLink
              href={`/tarot-novel/acts/act-${number + 1}`}
              variant="secondary"
            >
              {text("下一幕", "Next act")}
              <ArrowRight size={16} />
            </ButtonLink>
          )}
        </div>
      </section>
    </WorldFrame>
  );
}

export function NovelPlannedChapter({ chapter }: { chapter: PlannedChapter }) {
  const { t, text } = useNovelText();
  const act = acts[chapter.act - 1];
  return (
    <WorldFrame>
      <div className={styles.back}>
        <ButtonLink href={`/tarot-novel/acts/${act.slug}`} variant="ghost">
          <ArrowLeft size={16} />
          {t(act.name)}
        </ButtonLink>
      </div>
      <article className={styles.plannedReader}>
        <header className={styles.actHeader}>
          <span className={styles.eyebrow}>{t(novelTitle)}</span>
          <h1>
            {text(`第 ${chapter.number} 章 · `, `Chapter ${chapter.number} · `)}
            {t(chapter.title)}
          </h1>
        </header>
        <Art src={act.image} label={act.name} priority />
        <section className={styles.section}>
          <h2>{text("章节梗概", "Chapter outline")}</h2>
          <p className={styles.lead}>{t(chapter.summary)}</p>
          <p className={styles.pending} role="status">
            {text(
              "本章正文尚未发布。作者更新后，完整正文和章节视频将在这里呈现。",
              "This chapter's story has not been published yet. The full text and any chapter video will appear here after the author publishes an update.",
            )}
          </p>
          <div className={styles.actions}>
            {chapter.number > 1 && (
              <ButtonLink
                href={`/tarot-novel/chapter-${chapter.number - 1}`}
                variant="ghost"
              >
                <ArrowLeft size={16} />
                {text("上一章", "Previous chapter")}
              </ButtonLink>
            )}
            {chapter.number < 50 && (
              <ButtonLink
                href={`/tarot-novel/chapter-${chapter.number + 1}`}
                variant="secondary"
              >
                {text("下一章", "Next chapter")}
                <ArrowRight size={16} />
              </ButtonLink>
            )}
            <ButtonLink href="/tarot-novel#chapters" variant="ghost">
              {text("章节目录", "All chapters")}
            </ButtonLink>
          </div>
        </section>
      </article>
    </WorldFrame>
  );
}
