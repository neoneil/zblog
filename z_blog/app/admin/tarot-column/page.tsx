import DeletePostButton from "@/components/admin/delete-post-button";
import { PageHero, PageSection, PageShell } from "@/components/site/page-shell";
import { ButtonLink } from "@/components/ui/button";
import { requireRole } from "@/lib/auth/require-user";
import { tarotColumnAdminPath, tarotColumnPath } from "@/lib/tarot-column";

export default async function TarotColumnAdminPage() {
  const { supabase } = await requireRole(["admin", "editor"], "/", tarotColumnAdminPath);
  const { data, error } = await supabase.from("tarot_column_articles").select("id,title,status")
    .order("series_order", { ascending: true, nullsFirst: false })
    .order("created_at", { ascending: true })
    .order("id");

  return (
    <PageShell>
      <PageHero title="王牌专栏管理">
        <ButtonLink href={`${tarotColumnAdminPath}/new`} variant="primary">新建文章</ButtonLink>
      </PageHero>
      <PageSection className="pt-0">
        {error && <p role="alert">加载失败：{error.message}</p>}
        {data?.length === 0 && <p>还没有文章。</p>}
        <ul className="space-y-3">
          {data?.map((article) => (
            <li key={article.id} className="flex flex-wrap items-center justify-between gap-4 rounded-lg border border-[var(--border)] bg-[var(--card)] p-4">
              <div>
                <h2 className="font-semibold">{article.title}</h2>
                <p className="text-sm text-[var(--text-soft)]">{article.status === "published" ? "已发布" : "草稿"}</p>
              </div>
              <div className="flex flex-wrap items-start gap-2">
                {article.status === "published" && <ButtonLink size="sm" href={`${tarotColumnPath}/${article.id}`}>查看</ButtonLink>}
                <ButtonLink size="sm" href={`${tarotColumnAdminPath}/${article.id}/edit`}>编辑</ButtonLink>
                <DeletePostButton postId={article.id} postTitle={article.title} tarotColumn />
              </div>
            </li>
          ))}
        </ul>
      </PageSection>
    </PageShell>
  );
}
