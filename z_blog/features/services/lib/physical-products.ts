import "server-only";
import { digitalProductCategory, type DigitalProductCategory } from "./digital-product-category";
import type { TextFormats } from "@/lib/editorial-format";

import { cache } from "react";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import { products, videoCourses, videoCourseSlugs, type Product } from "./catalog";
import { readEmailTarotPrices } from "./email-tarot-prices";
import { readTarotReadingPrices } from "./tarot-reading-prices";
import { defaultTarotReadingPrices, TAROT_READING_ID } from "./tarot-reading-options";
import { EMAIL_READING_PRODUCT_ID } from "./email-reading-order";

export const imageBucket = "physical-product-images";
// Select the row so the store can read both schemas during the description rollout.
export const productFields = "*";

export type PhysicalProduct = {
  slug: string;
  title_zh: string;
  title_en: string;
  subtitle_zh: string;
  subtitle_en: string;
  description_zh?: string;
  description_en?: string;
  price_stars: number;
  image: string;
  created_at: string;
  updated_at: string;
  archived: boolean;
  birth_form?: boolean;
  category?: DigitalProductCategory | null;
  text_formats?: TextFormats;
};

const managedPhysical = new Set(["stellar-soul-sigil", "celestial-jewelry", "mystic-fragrances", "arcane-creations"]);

const managedDigital = new Set([
  "natal-chart-interpretation-masterclass", "astrological-forecasting-with-transits", "tarot-course", "tarot-reading",
  "personal-tarot-reading-by-email", "lectures-and-mystic-salons",
]);

const digitalOriginalSlugs = new Set([
  "physical-65634cc9-2c52-4529-a4d7-9c33227ee432", // 双人星魂日记
  "physical-e1bec729-28fe-42fc-9d40-17d8e4a57990", // 21天失恋自我关怀
  "physical-c5572f22-f3be-497a-b525-3adceb3a13a0", // 心动的指南针
  "physical-01c94de8-3979-4354-9052-221530e293e8", // 双星之间 · 暧昧关系探索
]);

function asProduct(row: PhysicalProduct, original: Product | undefined, digital: boolean): Product {
  const subtitle = { zh: row.subtitle_zh, en: row.subtitle_en };
  const physicalCategory = digitalOriginalSlugs.has(row.slug) ? "digital-originals" : "physical";
  return {
    ...original,
    id: original?.id ?? row.slug,
    slug: row.slug,
    title: { zh: row.title_zh, en: row.title_en },
    image: row.image,
    // The legacy column stores 100 units per AUD, matching Australian cents.
    priceCents: original?.emailPackagePrices?.[1] ?? original?.tarotReadingPrices?.[30] ?? row.price_stars,
    category: digital ? digitalProductCategory(row.slug, row.category) : physicalCategory,
    date: row.created_at.slice(0, 10),
    intro: subtitle,
    subtitle,
    textFormats: row.text_formats,
    description: { zh: row.description_zh ?? "", en: row.description_en ?? "" },
    birthForm: digital && (row.birth_form ?? original?.birthForm ?? false),
    sections: digital ? (original ?? (row.birth_form ? products.find((item) => item.id === "natal-masterclass") : undefined))?.sections ?? [] : [],
    availabilityNote: original?.availabilityNote && digital ? original.availabilityNote : { zh: "结算暂未开放。", en: "Checkout is not available yet." },
  };
}

export const shopProducts = cache(async (): Promise<Product[]> => {
  const db = await createClient();
  const digitalProducts = (fields: string) => db.from("digital_products").select(fields)
    .eq("archived", false).order("created_at").order("slug");
  const [physical, digitalWithBirth, prices, tarotPrices] = await Promise.all([
    db.from("physical_products").select(productFields).eq("archived", false).order("created_at").order("slug"),
    digitalProducts("*,birth_form"),
    readEmailTarotPrices().catch(() => null),
    readTarotReadingPrices().catch(() => null),
  ]);
  const digital = digitalWithBirth.error?.code === "42703" || digitalWithBirth.error?.code === "PGRST204"
    ? await digitalProducts(productFields) : digitalWithBirth;
  const tarotReadingPrices = tarotPrices ?? defaultTarotReadingPrices;
  const catalog = [...products, ...videoCourses].map((product) => {
    if (product.id === TAROT_READING_ID) {
      return { ...product, priceCents: tarotReadingPrices[30], tarotReadingPrices };
    }
    if (product.id === EMAIL_READING_PRODUCT_ID && prices) {
      return { ...product, priceCents: prices[1], emailPackagePrices: prices };
    }
    return product;
  });
  const originals = new Map(catalog.map((item) => [item.slug, item]));
  const publishedPhysical = ((physical.data ?? []) as PhysicalProduct[])
    .map((row) => asProduct(row, originals.get(row.slug), false));
  const publishedDigital = ((digital.data ?? []) as unknown as PhysicalProduct[])
    .map((row) => asProduct(row, originals.get(row.slug), true));
  const replacements = new Map([...publishedPhysical, ...publishedDigital].map((item) => [item.slug, item]));
  // Before seeding, the existing course entries remain available. An archived row
  // must stay hidden even though the public digital-product policy filters it out.
  const missingCourses = videoCourseSlugs.filter((slug) => !replacements.has(slug));
  const archivedCourses = new Set<string>();
  if (missingCourses.length) {
    try {
      const { data } = await createAdminClient().from("digital_products").select("slug")
        .in("slug", missingCourses).eq("archived", true);
      for (const { slug } of data ?? []) archivedCourses.add(slug);
    } catch {
      // Keep the built-in course catalog available when admin credentials are absent.
    }
  }
  const existing = catalog.flatMap((item) => {
    if (videoCourseSlugs.some((slug) => slug === item.slug)) {
      if (archivedCourses.has(item.slug)) return [];
      return [replacements.get(item.slug) ?? item];
    }
    const managed = (managedPhysical.has(item.slug) && !physical.error) ||
      (managedDigital.has(item.slug) && !digital.error &&
        (item.id !== "natal-masterclass" || !digitalWithBirth.error));
    return managed ? replacements.get(item.slug) ?? [] : item;
  });
  return [...existing, ...publishedPhysical.filter(({ slug }) => !originals.has(slug)),
    ...publishedDigital.filter(({ slug }) => !originals.has(slug))];
});
