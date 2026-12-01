import { notFound } from "next/navigation";
import { PageSection, PageShell } from "@/components/site/page-shell";
import { LocalizedText } from "@/components/site/preferences-provider";
import { ProductCard } from "@/features/services/components/shop-shared";
import styles from "@/features/services/components/services.module.css";
import { astrologyCollections } from "@/features/services/lib/astrology-collections";
import { shopProducts } from "@/features/services/lib/physical-products";

type Props = { params: Promise<{ kind: string }> };

export default async function AstrologyCollectionPage({ params }: Props) {
  const { kind } = await params;
  if (kind !== "email" && kind !== "voice") notFound();

  const collection = astrologyCollections[kind];
  const catalog = new Map((await shopProducts()).map((product) => [product.slug, product]));
  return (
    <PageShell>
      <PageSection>
        <header className="mb-6 space-y-3">
          <h1 className="text-3xl font-semibold"><LocalizedText copy={collection.title} /></h1>
          <p className="text-[var(--text-soft)]"><LocalizedText copy={collection.description} /></p>
        </header>
        <div className={styles.consultationGrid}>
          {collection.slugs.map((slug) => {
            const product = catalog.get(slug);
            return product ? <ProductCard key={slug} product={product} /> : null;
          })}
        </div>
      </PageSection>
    </PageShell>
  );
}
