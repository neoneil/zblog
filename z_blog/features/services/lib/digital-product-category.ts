import { astrologyCollections } from "./astrology-collections";
import { products, videoCourses } from "./catalog";

export const digitalProductCategories = [
  { value: "courses", zh: "线上课程", en: "Online courses" },
  { value: "readings", zh: "解读服务", en: "Readings" },
  { value: "digital-originals", zh: "数字原创产品", en: "Original digital products" },
  { value: "special", zh: "主题活动与特别企划", en: "Events & special projects" },
] as const;

export type DigitalProductCategory = (typeof digitalProductCategories)[number]["value"];

export function isDigitalProductCategory(value: unknown): value is DigitalProductCategory {
  return digitalProductCategories.some(category => category.value === value);
}

const astrologyReadingSlugs = new Set([
  ...astrologyCollections.voice.slugs,
  ...astrologyCollections.email.slugs,
  "digital-d5ceab4b-db7b-49ed-9407-67325647c2d0", // 星辰生命密码
]);

const catalogCategories = new Map([...products, ...videoCourses].map(product => [product.slug, product.category]));

export function digitalProductCategory(slug: string, stored: unknown): DigitalProductCategory {
  if (isDigitalProductCategory(stored)) return stored;
  const original = catalogCategories.get(slug);
  if (isDigitalProductCategory(original)) return original;
  return astrologyReadingSlugs.has(slug) ? "readings" : "digital-originals";
}
