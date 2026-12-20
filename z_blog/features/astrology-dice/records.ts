import type { DiceLanguage } from "./knowledge";

export type DiceRecord = {
  id: string;
  question: string;
  language: DiceLanguage;
  planet: number;
  sign: number;
  house: number;
  state: "rolled" | "generating" | "ready";
  report: string | null;
  completed_at: string | null;
  base_house: number | null;
  target_house: number | null;
};

export type DiceResult = {
  status: "ok" | "empty" | "sign-in" | "limit" | "busy" | "missing" | "invalid" | "unavailable" | "failed";
  remaining?: number;
  row?: DiceRecord;
};
