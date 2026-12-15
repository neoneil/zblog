import { TarotColumnForm } from "@/components/admin/tarot-column-form";
import { requireRole } from "@/lib/auth/require-user";
import { tarotColumnAdminPath } from "@/lib/tarot-column";

export default async function NewTarotArticlePage() {
  await requireRole(["admin", "editor"], "/", `${tarotColumnAdminPath}/new`);
  return (
    <main className="mx-auto max-w-4xl px-6 py-12 text-[var(--text)]">
      <h1 className="mb-6 text-3xl font-bold">新建王牌专栏文章</h1>
      <TarotColumnForm />
    </main>
  );
}
