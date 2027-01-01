import Link from "next/link";
import { notFound } from "next/navigation";
import { PageSection, PageShell } from "@/components/site/page-shell";
import { LocalizedText } from "@/components/site/preferences-provider";
import { ButtonLink } from "@/components/ui/button";
import articles from "@/features/classical-astrology/articles.json";
import {
  classicalAstrologyCategories,
  classicalAstrologyHouses,
  classicalAstrologyLabel,
  classicalAstrologyPath,
} from "@/features/classical-astrology/categories";
import cardEffects from "@/features/stella/components/card-effects.module.css";

type Props = { params: Promise<{ segments?: string[] }> };

export async function generateMetadata({ params }: Props) {
  const [slug, id] = (await params).segments ?? [];
  return { title: slug === "article" ? articles.find(item => item.id === id)?.title : classicalAstrologyLabel.zh };
}

export default async function ClassicalAstrologyPage({ params }: Props) {
  const segments = (await params).segments ?? [];
  const [slug, id] = segments;

  if (slug === "article") {
    const article = segments.length === 2 && articles.find(item => item.id === id);
    if (!article) notFound();
    const category = article.categories.find(value => value.startsWith("house-")) ?? article.categories[0];
    return <PageShell><PageSection>
      <article lang="zh-Hans" className="mx-auto max-w-3xl">
        <ButtonLink href={classicalAstrologyPath + "/" + category} variant="secondary">
          <LocalizedText copy={{ zh: "返回文章目录", en: "Back to articles" }} />
        </ButtonLink>
        <h1 className="my-8 text-3xl font-semibold leading-tight sm:text-4xl">{article.title}</h1>
        <div className="space-y-4 leading-relaxed [overflow-wrap:anywhere]">
          {article.body.map(({ kind, text }, index) => kind === "h"
            ? <h2 key={index} className="pt-4 text-xl font-semibold text-[var(--archive-heading)]">{text}</h2>
            : <p key={index} className={kind === "li" ? "ml-5 whitespace-pre-line" : "whitespace-pre-line"}>{kind === "li" ? "• " : ""}{text}</p>)}
        </div>
      </article>
    </PageSection></PageShell>;
  }

  const category = [...classicalAstrologyCategories, ...classicalAstrologyHouses].find(item => item.slug === slug);
  if (segments.length > 1 || (slug && !category)) notFound();
  const selected = category ? articles.filter(item => item.categories.includes(category.slug)) : articles;

  return <PageShell><PageSection>
    <ButtonLink href="/posts" variant="secondary"><LocalizedText copy={{ zh: "返回博客", en: "Back to blog" }} /></ButtonLink>
    <h1 className="my-6 text-3xl font-semibold sm:text-4xl"><LocalizedText copy={category?.label ?? classicalAstrologyLabel} /></h1>
    <nav aria-label={classicalAstrologyLabel.zh} className="mb-8 space-y-4">
      <div className="flex flex-wrap gap-2">
        {classicalAstrologyCategories.map(item => (
          <ButtonLink key={item.slug} href={classicalAstrologyPath + "/" + item.slug}
            variant={slug === item.slug ? "primary" : "secondary"} size="sm">
            <LocalizedText copy={item.label} />
          </ButtonLink>
        ))}
      </div>
      {(!slug || slug === "houses" || slug.startsWith("house-")) && (
        <details open={Boolean(slug)} className="rounded-lg border border-[var(--border)] p-3">
          <summary className="cursor-pointer"><LocalizedText copy={{ zh: "十二宫目录", en: "Twelve houses" }} /></summary>
          <div className="mt-3 flex flex-wrap gap-2">
            {classicalAstrologyHouses.map(house => (
              <ButtonLink key={house.slug} href={classicalAstrologyPath + "/" + house.slug}
                variant={slug === house.slug ? "primary" : "secondary"} size="sm">
                <LocalizedText copy={house.label} />
              </ButtonLink>
            ))}
          </div>
        </details>
      )}
    </nav>
    <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {selected.map(item => (
        <li key={item.id}>
          <Link href={classicalAstrologyPath + "/article/" + item.id}
            className={cardEffects.glow + " block h-full overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--card)]"}>
            <div className="grid aspect-video place-items-center bg-[var(--card-soft)] text-sm text-[var(--text-soft)]">
              <LocalizedText copy={{ zh: "暂无图片", en: "No image available" }} />
            </div>
            <h2 lang="zh-Hans" className="p-4 text-lg font-semibold leading-snug text-[var(--archive-heading)]">{item.title}</h2>
          </Link>
        </li>
      ))}
    </ul>
  </PageSection></PageShell>;
}
