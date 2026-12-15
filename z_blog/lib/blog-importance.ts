export const maxBlogImportance = 2_147_483_647;

export function readBlogImportance(form: FormData) {
  const value = String(form.get("importance") ?? "").trim();
  if (!value) return 0;
  const score = Number(value);
  return /^\d+$/.test(value) && Number.isInteger(score) && score <= maxBlogImportance ? score : null;
}

export function isMissingBlogImportance(error: { code?: string; message: string } | null) {
  return (error?.code === "42703" || error?.code === "PGRST204") && /\bimportance\b/.test(error.message);
}
