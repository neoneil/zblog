import { readWithTarotSubtitle, readWithTextFormats } from "@/lib/read-text-formats";
import { FormattedText } from "@/components/editorial/formatted-text";
import cardEffects from "@/features/stella/components/card-effects.module.css";
import Image from "next/image";
import Link from "next/link";
import { PageSection, PageShell } from "@/components/site/page-shell";
import { ButtonLink } from "@/components/ui/button";
import { siteImage, siteImages } from "@/lib/site-images";
import { createClient } from "@/lib/supabase/server";
import { tarotCardTitleFormats, tarotColumnGold, tarotColumnPath, tarotSectionNumbers, type TarotArticle } from "@/lib/tarot-column";

type TarotCard = Pick<TarotArticle, "id" | "title" | "subtitle" | "text_formats">
  & Partial<Record<`section_image_${(typeof tarotSectionNumbers)[number]}`, string | null>>;

const coverFields = tarotSectionNumbers.map((number) => `section_image_${number}:sections->${number - 1}->>image`).join(",");

export const metadata = { title: "王牌专栏" };

export default async function TarotColumnPage() {
  const supabase = await createClient();
  const { data, error } = await readWithTarotSubtitle((includeSubtitle) => readWithTextFormats((includeFormats) => supabase.from("tarot_column_articles")
    .select(`id,title${includeSubtitle ? ",subtitle" : ""}${includeFormats ? ",text_formats" : ""},${coverFields}`)
    .eq("status", "published")
    .order("series_order", { ascending: true, nullsFirst: false })
    .order("created_at", { ascending: true })
    .order("id")
    .overrideTypes<TarotCard[], { merge: false }>()));
  const image = siteImages["tarot-column"];

  return (
    <PageShell>
      <PageSection>
        <Image src={siteImage("tarot-column")} alt="" width={image.width} height={image.height}
          sizes="(max-width: 1280px) 100vw, 1280px" className="block h-auto w-full rounded-[var(--radius-lg)]" preload />
        <div className="my-8 space-y-3 text-center">
          <p className="font-semibold text-[var(--primary)]">王牌专栏 · 系列连载</p>
          <h1 className="text-3xl font-bold sm:text-4xl">透特小熊之旅 · 78张牌 · N个人性秘密</h1>
          <p className="text-[var(--text-soft)]">每一张塔罗牌，都是一面人性的镜子。</p>
          <ButtonLink href="/posts">返回博客</ButtonLink>
        </div>
        {error && <p role="alert">专栏暂时无法加载。</p>}
        {data?.length === 0 && <p>专栏暂时还没有文章。</p>}
        <ul className="mx-auto grid max-w-5xl gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {data?.map((article) => {
            const cover = tarotSectionNumbers.map(number => article[`section_image_${number}`]).find(value => value?.trim());
            return (
              <li key={article.id}>
                <Link href={`${tarotColumnPath}/${article.id}`}
                  className={`${cardEffects.glow} relative isolate flex h-full min-w-0 flex-col justify-end overflow-hidden rounded-xl border border-[var(--border)] bg-[#20152d] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)] ${cover ? "aspect-[2/3]" : "min-h-36"}`}>
                  {cover && (
                    // eslint-disable-next-line @next/next/no-img-element -- Reuse each article’s first image, including legacy media URLs.
                    <img src={cover} alt="" loading="lazy" decoding="async"
                      className="absolute inset-0 -z-20 h-full w-full object-cover object-top" />
                  )}
                  {cover && <span aria-hidden="true" className="absolute inset-0 -z-10 bg-[linear-gradient(to_top,#000_0%,rgba(0,0,0,0.88)_18%,rgba(0,0,0,0.58)_36%,transparent_64%)]" />}
                  <div className="space-y-2 p-4 [overflow-wrap:anywhere] sm:p-5">
                    <span className={`block text-lg font-semibold leading-snug sm:text-xl ${tarotColumnGold}`}>
                      <FormattedText text={article.title} ranges={tarotCardTitleFormats(article.text_formats?.title)} />
                    </span>
                    {article.subtitle?.trim() && <p className="text-sm leading-relaxed !text-white">{article.subtitle}</p>}
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>
      </PageSection>
    </PageShell>
  );
}
