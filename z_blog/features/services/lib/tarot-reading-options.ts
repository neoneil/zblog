export const TAROT_READING_ID = "tarot-reading";
export const tarotDurations = [30, 45, 60, 90] as const;
export type TarotDuration = (typeof tarotDurations)[number];
export type TarotReadingPrices = Record<TarotDuration, number>;
export const defaultTarotReadingPrices: TarotReadingPrices = {
  30: 9000,
  45: 13500,
  60: 18000,
  90: 22000,
};

export function tarotDuration(value: number): TarotDuration {
  return tarotDurations.find((duration) => duration === value) ?? 30;
}

export function tarotDurationLabel(duration: TarotDuration) {
  return { en: `${duration} minutes`, zh: `${duration} 分钟` };
}
