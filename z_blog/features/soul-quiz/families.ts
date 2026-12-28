import quiz from "./data.json";

export const soulFamilies = quiz.archetypes.map(({ code, name_zh, name_en, theme_zh, theme_en }) => ({
  code,
  name: { zh: name_zh, en: name_en },
  theme: { zh: theme_zh, en: theme_en },
}));

export function findSoulFamily(code?: string | null) {
  return soulFamilies.find((family) => family.code === code);
}
