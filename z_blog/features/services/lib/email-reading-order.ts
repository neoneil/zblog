export const EMAIL_READING_PRODUCT_ID = "personal-tarot-email";
export const emailPackageSizes = [1, 3, 6] as const;
export type EmailPackageSize = (typeof emailPackageSizes)[number];
export type EmailPackagePrices = Record<EmailPackageSize, number>;
export const defaultEmailPackagePrices: EmailPackagePrices = { 1: 4500, 3: 9000, 6: 18000 };

export function emailPackageSize(quantity: number): EmailPackageSize {
  return emailPackageSizes.find((size) => size >= quantity) ?? 6;
}

export function emailPackageLabel(size: EmailPackageSize) {
  return size === 1
    ? { zh: "1 个问题", en: "1 question" }
    : size === 3
      ? { zh: "最多 3 个问题", en: "Up to 3 questions" }
      : { zh: "最多 6 个问题 · 综合邮件解读", en: "Up to 6 questions · Comprehensive email reading" };
}

export type EmailReadingDraft = {
  name: string;
  birthDate: string;
  email: string;
  background: string;
  questions: string[];
};

export function normaliseEmailReadingDraft(
  value: unknown,
  today: string,
): EmailReadingDraft | null {
  if (!value || typeof value !== "object") return null;
  const item = value as Record<string, unknown>;
  if (
    ["name", "birthDate", "email", "background"].some(
      (key) => typeof item[key] !== "string",
    ) ||
    !Array.isArray(item.questions)
  )
    return null;
  const name = (item.name as string).trim(),
    email = (item.email as string).trim(),
    birthDate = item.birthDate as string,
    background = (item.background as string).trim();
  if (
    !name ||
    name.length > 120 ||
    email.length > 254 ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
    background.length > 4000
  )
    return null;
  if (birthDate) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(birthDate) || birthDate > today)
      return null;
    const date = new Date(`${birthDate}T00:00:00Z`);
    if (
      Number.isNaN(date.getTime()) ||
      date.toISOString().slice(0, 10) !== birthDate
    )
      return null;
  }
  if (
    !item.questions.length ||
    item.questions.length > 6 ||
    item.questions.some(
      (question) =>
        typeof question !== "string" ||
        !question.trim() ||
        question.trim().length > 2000,
    )
  )
    return null;
  return {
    name,
    email,
    birthDate,
    background,
    questions: item.questions.map((question) => (question as string).trim()),
  };
}
