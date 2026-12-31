import { BlogComments } from "@/features/blog-comments/comments";
import { readWithTarotSubtitle, readWithTextFormats } from "@/lib/read-text-formats";
import { FormattedText } from "@/components/editorial/formatted-text";
import { EditorialMarkdown } from "@/components/editorial/editorial-markdown";
import { notFound } from "next/navigation";
import { PageSection, PageShell } from "@/components/site/page-shell";
import { ButtonLink } from "@/components/ui/button";
import { createClient } from "@/lib/supabase/server";
import { tarotArticleId, tarotColumnPath, type TarotArticle } from "@/lib/tarot-column";

export default async function TarotArticlePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!tarotArticleId.test(id)) notFound();
  const supabase = await createClient();
  const { data: article, error } = await readWithTarotSubtitle((includeSubtitle) => readWithTextFormats((includeFormats) => supabase.from("tarot_column_articles")
    .select(`title,sections${includeSubtitle ? ",subtitle" : ""}${includeFormats ? ",text_formats" : ""}`)
    .eq("id", id).eq("status", "published").maybeSingle().overrideTypes<Pick<TarotArticle, "title" | "subtitle" | "sections" | "text_formats"> | null, { merge: false }>()));
  if (error) throw error;
  if (!article) notFound();
  const sections = article.sections.map((section, index) => ({ ...section, number: index + 1 })).filter(({ image, audio, text }) => image || audio || text?.trim());

  return (
    <PageShell>
      <PageSection>
        <article className="mx-auto max-w-3xl space-y-8">
          <header className="space-y-5">
            <ButtonLink href={tarotColumnPath}>返回王牌专栏</ButtonLink>
            <h1 className="text-3xl font-bold sm:text-4xl"><FormattedText text={article.title} ranges={article.text_formats?.title} /></h1>
            {article.subtitle?.trim() && <p className="text-base sm:text-lg"><span className="text-white">{article.subtitle}</span></p>}
          </header>
          {sections.length === 0 && <p className="text-[var(--text-soft)]">正文尚未更新。</p>}
          {sections.map(({ image, audio, text, number }) => (
            <section key={number} className="space-y-5">
              {image && (
                // eslint-disable-next-line @next/next/no-img-element -- Article images are streamed from R2.
                <img src={image} alt="" loading="lazy" className="block h-auto w-full rounded-2xl" />
              )}
              {audio && (
                <audio aria-label={`文章音频 ${number}`} controls controlsList="nodownload" preload="none" src={audio} className="w-full">
                  当前浏览器不支持音频播放。
                </audio>
              )}
              {text?.trim() && (
                <div className="prose prose-lg editorial-prose max-w-none [&_p]:whitespace-pre-line">
                  <EditorialMarkdown content={text} ranges={article.text_formats?.[`text-${number}`]} />
                </div>
              )}
            </section>
          ))}
        </article>
        <BlogComments target={{ kind: "tarot", id, path: `${tarotColumnPath}/${id}` }} />
      </PageSection>
    </PageShell>
  );
}
