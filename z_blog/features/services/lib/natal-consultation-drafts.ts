export type NatalDraft = {
  name: string;
  date: string;
  time: string;
  unknown: boolean;
  city: string;
  country: string;
  email: string;
  level: string;
  topics: string[];
  questions: string;
};

// Keep sensitive birth information out of browser storage and the cart payload.
export const natalDrafts: Record<string, NatalDraft | undefined> = {};
