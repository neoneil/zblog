import { readWithTextFormats } from "@/lib/read-text-formats";
import { FormattedText } from "@/components/editorial/formatted-text";
import Image from "next/image";
import Link from "next/link";
import { PageSection, PageShell } from "@/components/site/page-shell";
import { ButtonLink } from "@/components/ui/button";
import { siteImage, siteImages } from "@/lib/site-images";
import { createClient } from "@/lib/supabase/server";
import { tarotColumnPath, type TarotArticle } from "@/lib/tarot-column";

export const metadata = { title: "王牌专栏" };

export default async function TarotColumnPage() {
  const supabase = await createClient();
  const { data, error } = await readWithTextFormats((includeFormats) => supabase.from("tarot_column_articles")
    .select(includeFormats ? "id,title,text_formats" : "id,title")
    .eq("status", "published")
    .order("series_order", { ascending: true, nullsFirst: false })
    .order("created_at", { ascending: true })
    .order("id")
    .overrideTypes<Pick<TarotArticle, "id" | "title" | "text_formats">[], { merge: false }>());
  const image = siteImages["tarot-column"];

  return (
    <PageShell>
      <PageSection>
        <Image src={siteImage("tarot-column")} alt="" width={image.width} height={image.height}
          sizes="(max-width: 1280px) 100vw, 1280px" className="block h-auto w-full rounded-[var(--radius-lg)]" preload />
        <div className="my-8 space-y-3 text-center">
          <p className="font-semibold text-[var(--primary)]">王牌专栏 · 系列连载</p>
          <h1 className="text-3xl font-bold sm:text-4xl">78张塔罗，78个人性的秘密</h1>
          <p className="text-[var(--text-soft)]">每一张塔罗牌，都是一面人性的镜子。</p>
          <ButtonLink href="/posts">返回博客</ButtonLink>
        </div>
        {error && <p role="alert">专栏暂时无法加载。</p>}
        {data?.length === 0 && <p>专栏暂时还没有文章。</p>}
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {data?.map((article) => (
            <li key={article.id}>
              <Link href={`${tarotColumnPath}/${article.id}`}
                className="flex h-full items-center justify-between gap-4 rounded-xl border border-[var(--border)] bg-[var(--card)] p-5 font-semibold transition hover:border-[var(--primary)] hover:text-[var(--primary)]">
                <span><FormattedText text={article.title} ranges={article.text_formats?.title} /></span>
                <span aria-hidden="true">→</span>
              </Link>
            </li>
          ))}
        </ul>
      </PageSection>
    </PageShell>
  );
}
