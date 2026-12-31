import { siteImage } from "@/lib/site-images";
import { PageSection, PageShell } from "@/components/site/page-shell";
import { LocalizedText } from "@/components/site/preferences-provider";
import { ProductCard } from "@/features/services/components/shop-shared";
import { shopProducts } from "@/features/services/lib/physical-products";

export const metadata = { title: "占星研习 · Astrology Study" };

const courseSlugs = ["astrological-forecasting-with-transits", "astrology-course"] as const;

export default async function AstrologyStudyPage() {
  const catalog = new Map((await shopProducts()).map((product) => [product.slug, product]));

  return (
    <PageShell>
      <PageSection>
        <h1 className="mb-6 text-3xl font-semibold sm:text-4xl">
          <LocalizedText copy={{ zh: "占星研习", en: "Astrology Study" }} />
        </h1>
        <div className="grid max-w-4xl grid-cols-1 gap-5 sm:grid-cols-2">
          {courseSlugs.map((slug) => {
            const product = catalog.get(slug);
            return product ? <ProductCard key={slug} product={{ ...product, image: siteImage(slug) }} squareCover={false} /> : null;
          })}
        </div>
      </PageSection>
    </PageShell>
  );
}
