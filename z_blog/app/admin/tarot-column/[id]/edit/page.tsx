import { readWithTextFormats } from "@/lib/read-text-formats";
import { notFound } from "next/navigation";
import { TarotColumnForm } from "@/components/admin/tarot-column-form";
import { requireRole } from "@/lib/auth/require-user";
import { tarotArticleId, tarotColumnAdminPath, type TarotArticle } from "@/lib/tarot-column";

export default async function EditTarotArticlePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { supabase } = await requireRole(["admin", "editor"], "/", `${tarotColumnAdminPath}/${id}/edit`);
  if (!tarotArticleId.test(id)) notFound();
  const { data, error } = await readWithTextFormats((includeFormats) => supabase.from("tarot_column_articles")
    .select(includeFormats ? "id,title,status,sections,text_formats" : "id,title,status,sections")
    .eq("id", id).maybeSingle().overrideTypes<TarotArticle | null, { merge: false }>());
  if (error) throw error;
  if (!data) notFound();

  return (
    <main className="mx-auto max-w-4xl px-6 py-12 text-[var(--text)]">
      <h1 className="mb-6 text-3xl font-bold">编辑王牌专栏文章</h1>
      <TarotColumnForm article={data} />
    </main>
  );
}
