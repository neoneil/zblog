export const classicalAstrologyPath = "/posts/classical-astrology";
export const classicalAstrologyLabel = { zh: "古典占星学应用", en: "Applied Classical Astrology" };

export const classicalAstrologyCategories = [
  { slug: "houses", label: { zh: "占星宫位", en: "Astrological Houses" } },
  { slug: "aspects", label: { zh: "占星相位", en: "Astrological Aspects" } },
  { slug: "transits", label: { zh: "占星流年", en: "Astrological Transits" } },
] as const;

export const classicalAstrologyHouses = Array.from({ length: 12 }, (_, index) => ({
  slug: "house-" + (index + 1),
  label: { zh: "第" + (index + 1) + "宫", en: "House " + (index + 1) },
}));

export const classicalAstrologyNavigation = classicalAstrologyCategories.map(({ slug, label }) => ({
  label,
  href: classicalAstrologyPath + "/" + slug,
  ...(slug === "houses" && { children: classicalAstrologyHouses.map(house => ({
    label: house.label,
    href: classicalAstrologyPath + "/" + house.slug,
  })) }),
}));
