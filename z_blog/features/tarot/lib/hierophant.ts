import catalogue from "../data/hierophant-doors.json";
import { situationCatalogs } from "@/lib/tarot/situation-spreads";

export const hierophantTitle = {
  zh: "STELLARNESTS｜教皇的121道爱情审问",
  en: "THE HIEROPHANT · 121 QUESTIONS OF LOVE",
};

export const relationshipStages = catalogue.stages;
const spreads = new Map(situationCatalogs.relationships.situations.map((spread) => [spread.id, spread]));

export const loveDoors = catalogue.doors.map((door) => ({
  ...door,
  questions: door.questions.flatMap(({ id, number }) => {
    const spread = spreads.get(id);
    return spread ? [{
      id, number, title: spread.question, href: spread.href,
      cards: spread.positions.length, priceStars: 300, visible: true,
    }] : [];
  }),
}));

const farewellModes = new Set(loveDoors.find((door) => door.id === "farewell")?.questions
  .map(({ id }) => `relationship-${id}`));

export function isFarewellReading(mode: string) {
  return farewellModes.has(mode);
}

export type LoveDoor = (typeof loveDoors)[number];
export type LoveQuestion = LoveDoor["questions"][number];

export function dailyLoveQuestion(now: Date) {
  const date = new Intl.DateTimeFormat("en-AU", {
    timeZone: "Australia/Sydney", year: "numeric", month: "numeric", day: "numeric",
  }).formatToParts(now);
  const read = (part: Intl.DateTimeFormatPartTypes) => Number(date.find(({ type }) => type === part)?.value);
  const day = Math.floor(Date.UTC(read("year"), read("month") - 1, read("day")) / 86400000);
  const questions = loveDoors.flatMap((door) => door.questions);
  return questions[((day % questions.length) + questions.length) % questions.length];
}
