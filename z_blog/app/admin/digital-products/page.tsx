import { requireAdmin } from "@/lib/auth/require-admin";
import { createAdminClient } from "@/lib/supabase/admin";
import Container from "@/components/site/container";
import { PageShell } from "@/components/site/page-shell";
import { productFields, type PhysicalProduct } from "@/features/services/lib/physical-products";
import { videoCourseSlugs } from "@/features/services/lib/catalog";
import ProductManager from "../products/product-manager";

export const metadata = { title: "数字商品管理" };

export default async function AdminDigitalProductsPage() {
  await requireAdmin("/admin/digital-products");
  const { data, error } = await createAdminClient().from("digital_products")
    .select(productFields).eq("archived", false).order("created_at").order("slug");
  const products = (data ?? []) as PhysicalProduct[];
  const pinned = videoCourseSlugs.flatMap((slug) => products.filter((product) => product.slug === slug));
  const ordered = [...pinned, ...products.filter((product) => !pinned.includes(product))];
  return (
    <PageShell>
      <Container>
        <main className="space-y-6 py-8">
          <h1 className="text-3xl font-semibold">数字商品管理</h1>
          {error ? <p role="status">商品数据库暂不可用。请确认已执行数字商品表 SQL 后再刷新。</p>
            : <ProductManager kind="digital" products={ordered} />}
        </main>
      </Container>
    </PageShell>
  );
}
