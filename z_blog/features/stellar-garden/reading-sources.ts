import "server-only";

import weather from "@/features/weather/data.json";
import { tarotData } from "@/features/thoth/data/tarotData";
import { cardNameZh, majorNotes } from "@/features/thoth/data/card-translations";

export const weatherSources = weather.flatMap((group) => group.items.map((item) => ({
  id: item.id, mood: item.mood, zh: item.weather, en: item.english,
  theme: item.direction, practice: item.practice,
})));

const thothByGrowthTheme = [
  "0-the-fool", "3-the-empress", "1-the-magus", "2-the-high-priestess", "19-the-sun", "9-the-hermit",
  "8-adjustment", "13-death", "10-fortune", "21-the-universe", "17-the-star", "18-the-moon",
];

export function thothForSign(sign: number) {
  const id = thothByGrowthTheme[sign - 1];
  const card = tarotData.find((entry) => entry.id === id);
  if (!card) throw new Error("Missing Thoth card");
  return { id, zh: cardNameZh(card), en: card.name, theme: majorNotes[id]?.[2] ?? card.jungianMeaning };
}
