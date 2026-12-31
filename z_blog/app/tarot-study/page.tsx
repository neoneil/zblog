import { siteImage } from "@/lib/site-images";
import { PageSection, PageShell } from "@/components/site/page-shell";
import { LocalizedText } from "@/components/site/preferences-provider";
import { ProductCard } from "@/features/services/components/shop-shared";
import { shopProducts } from "@/features/services/lib/physical-products";

export const metadata = { title: "塔罗研习 · Tarot Study" };

const courseSlugs = ["tarot-course", "waite-course", "thoth-course"] as const;

export default async function TarotStudyPage() {
  const catalog = new Map((await shopProducts()).map((product) => [product.slug, product]));

  return (
    <PageShell>
      <PageSection>
        <h1 className="mb-6 text-3xl font-semibold sm:text-4xl">
          <LocalizedText copy={{ zh: "塔罗研习", en: "Tarot Study" }} />
        </h1>
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {courseSlugs.map((slug) => {
            const product = catalog.get(slug);
            return product ? <ProductCard key={slug} product={{ ...product, image: siteImage(slug) }} squareCover={false} /> : null;
          })}
        </div>
      </PageSection>
    </PageShell>
  );
}
