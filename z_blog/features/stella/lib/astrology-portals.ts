import { astrologyCollections } from "@/features/services/lib/astrology-collections";
import { siteImage } from "@/lib/site-images";
import type { LocalizedCopy } from "@/components/site/preferences-provider";

export const astrologyHomePortals: { href: string; title: LocalizedCopy; description: LocalizedCopy; action: LocalizedCopy; image: string }[] = [
  {
    href: "/astrology-readings",
    title: { zh: "占星在线测算", en: "Online Astrology Tools" },
    description: { zh: "本命星图、双人合盘、星辰命盘与生命灵数。", en: "Natal charts, synastry, stellar birth charts and numerology." },
    action: { zh: "立即测算", en: "Calculate now" },
    image: siteImage("astrology-online"),
  },
  {
    href: "/astrology-readings/email",
    title: astrologyCollections.email.title,
    description: astrologyCollections.email.description,
    action: { zh: "邮件咨询", en: "Request an email reading" },
    image: siteImage("home-astrology-email"),
  },
  {
    href: "/astrology-readings/voice",
    title: astrologyCollections.voice.title,
    description: astrologyCollections.voice.description,
    action: { zh: "立即预约", en: "Book a consultation" },
    image: siteImage("home-astrology-voice"),
  },
  {
    href: "/services/astrological-forecasting-with-transits",
    title: { zh: "占星研习", en: "Astrology Courses" },
    description: { zh: "与占星师一对一学习，循序探索星盘、行星与运势。", en: "Study charts, planets and transits one-on-one with an astrologer." },
    action: { zh: "查看课程", en: "View courses" },
    image: siteImage("home-astrology-study"),
  },
];

export const astrologyCalculatorEntries = [
  {
    title: { en: "NATAL CHART", zh: "本命星图" },
    description: {
      en: "Explore Your Key Planets, Houses, and Cosmic Rhythms — Discover a Clearer Path to Self-Understanding.",
      zh: "探索核心星体、宫位与宇宙能量节奏，开启更清晰的自我认知之旅。",
    },
    href: "/astroplate",
    image: siteImage("natal-chart"),
  },
  {
    title: { en: "SYNASTRY", zh: "双人合盘" },
    description: {
      en: "Explore Two Birth Charts — Discover Emotional Patterns and Cosmic Connections in Love, Business, Family, Friendship, and Work.",
      zh: "探索双人星盘，解读情感模式与星象连接，发现恋爱、商业合作、亲子、友谊及职场关系中的互动奥秘。",
    },
    href: "/synastry",
    image: siteImage("synastry"),
  },
  {
    title: { en: "STELLAR BIRTH CHART", zh: "星辰命盘" },
    description: {
      en: "Explore Your Natal Planets, Houses, and Aspects — Deepen Your Cosmic Understanding with Our Birth Chart Guide.",
      zh: "探索本命行星、宫位与相位，结合星盘指南，深入理解属于你的星辰密码。",
    },
    href: "/stella",
    guide: "/stella/birth-chart",
    image: siteImage("stellar-chart"),
  },
  {
    title: { en: "NUMEROLOGY", zh: "生命灵数" },
    description: {
      en: "Explore the Numbers Hidden in Your Birth Date — Discover Personal Insights and the Secrets of Your Life Path.",
      zh: "探索出生日期中隐藏的生命数字，发现个人特质与人生轨迹的神秘线索。",
    },
    href: "/stella/numerology",
    image: siteImage("numerology"),
  },
];

