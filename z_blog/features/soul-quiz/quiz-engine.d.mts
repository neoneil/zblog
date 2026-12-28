import type data from "./data.json";

export type Answer = { id: string; value: number };
export type QuizResult = {
  quiz_id: string;
  version: string;
  balanced: boolean;
  spread: number;
  primary: string[];
  top: string[];
  scores: { code: string; raw: number; index: number; rank: number }[];
};

export function scoreQuiz(quiz: typeof data, answers: Answer[]): QuizResult;
