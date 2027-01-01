import { classicalAstrologyLabel, classicalAstrologyNavigation, classicalAstrologyPath } from "@/features/classical-astrology/categories";
import { astrologyCalculatorEntries, astrologyHomePortals } from "@/features/stella/lib/astrology-portals";
import { tarotCollections } from "@/features/tarot/lib/entry-catalog";
import { tarotHomePortals } from "@/features/tarot/lib/home-portals";
import type { LocalizedCopy } from "./preferences-provider";

export type NavigationLink = { label: LocalizedCopy; href: string; localizedQuery?: boolean; navbarOnly?: boolean; children?: NavigationLink[] };
export type NavigationEntry = { id: string; label: LocalizedCopy; navbarLabel?: LocalizedCopy; href?: string; children?: NavigationLink[] };

export const siteNavigation: NavigationEntry[] = [
  { id: "home", label: { en: "HOME", zh: "首页" }, href: "/" },
  { id: "stories", label: { en: "STARDUST STORIES", zh: "星尘物语" }, href: "/tarot-novel" },
  {
    id: "archive", label: { en: "THE ESOTERIC ARCHIVE", zh: "秘学之源" }, children: [
      { label: { en: "TREE OF LIFE", zh: "生命之树" }, href: "/thoth/tree-of-life", localizedQuery: true },
      { label: { en: "THOTH WISDOM", zh: "透特奥义" }, href: "/thoth/tarot", localizedQuery: true },
      { label: { en: "ASTROLOGY", zh: "占星术" }, href: "/thoth/astrology", localizedQuery: true },
      { label: { en: "ESOTERIC LIBRARY", zh: "秘学藏书阁" }, href: "/thoth/library", localizedQuery: true },
    ],
  },
  {
    id: "tarot", label: { en: "TAROT", zh: "塔罗神谕" },
    children: tarotHomePortals.map(({ id, title, href }) => ({
      label: title,
      href,
      ...(id === "online" && {
        children: tarotCollections.readings.entries.map((entry) => ({
          label: entry.title,
          href: entry.href,
          localizedQuery: entry.href === "/thoth-tarot/readings",
        })),
      }),
    })),
  },
  {
    id: "blueprints", label: { en: "COSMIC BLUEPRINTS", zh: "星图与命数" },
    children: astrologyHomePortals.map(({ title, href }) => ({
      label: title,
      href,
      ...(href === "/astrology-readings" && {
        children: astrologyCalculatorEntries.map((entry) => ({ label: entry.title, href: entry.href })),
      }),
    })),
  },
  {
    id: "celestial", label: { en: "CELESTIAL INSIGHTS", zh: "星象与天机" }, children: [
      { label: { en: "STELLAR EXPLORER", zh: "星象天机" }, href: "/categories/understanding-children" },
      { label: { en: "ZODIAC SIGNS", zh: "黄道十二宫" }, href: "/stella/zodiac" },
      { label: { en: "HOROSCOPES", zh: "星座运势" }, href: "/stella/horoscope" },
      { label: { en: "LEARNING VIDEOS", zh: "星学影院" }, href: "/parentinglab/healingdaily/videos?category=general" },
    ],
  },
  { id: "shop", label: { en: "SHOP", zh: "奥秘商店" }, href: "/services" },
  { id: "community", label: { en: "COMMUNITY", zh: "社群" }, href: "/community" },
  { id: "contact", label: { en: "CONTACT US", zh: "联系我们" }, navbarLabel: { en: "My Blog", zh: "我的博客" }, children: [
    { label: { en: "My Blog", zh: "我的博客" }, href: "/posts", navbarOnly: true },
    { label: { en: "ONLINE CLASS", zh: "在线课堂" }, href: "/classroom" },
    { label: { en: "SEND A MESSAGE", zh: "星语传讯" }, href: "/contact" },
    { label: { en: "NEWSLETTER", zh: "订阅更新" }, href: "/#home-newsletter" },
    { label: classicalAstrologyLabel, href: classicalAstrologyPath, navbarOnly: true, children: classicalAstrologyNavigation },
  ] },
];
