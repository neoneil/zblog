import Link from "next/link";
import NewsletterForm from "@/components/site/newsletter-form";
import { FormattedText } from "@/components/editorial/formatted-text";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PostCoverPlaceholder } from "./post-cover-placeholder";
import { readBlogHome, type BlogHomeEntry } from "@/lib/blog-home";

const createdDate = new Intl.DateTimeFormat("zh-CN", {
  year: "numeric", month: "long", day: "numeric", timeZone: "Australia/Sydney",
});

type ArticleList = { entries: BlogHomeEntry[]; error: boolean };

function Links({ entries, error, showCover = false, empty }: ArticleList & { showCover?: boolean; empty: string }) {
  const coverClass = "aspect-[10/7] w-36 max-w-[48%] shrink-0 rounded-md sm:w-52 xl:w-60";

  return (
    <>
      {error && <p role="status" className="text-sm text-[var(--text-soft)]">部分文章暂时无法加载。</p>}
      {!error && entries.length === 0 && <p className="text-sm text-[var(--text-soft)]">{empty}</p>}
      {!!entries.length && (
        <ul className="divide-y divide-[var(--border)]">
          {entries.map((entry) => (
            <li key={entry.href}>
              <Link href={entry.href} className={`group flex items-center py-3 font-medium leading-snug hover:text-[var(--primary)] ${showCover
                ? "gap-4 text-base text-[var(--editorial-gold)] sm:text-lg"
                : "gap-3 text-sm"}`}>
                {showCover && (
                  entry.cover ? (
                    // eslint-disable-next-line @next/next/no-img-element -- Existing article covers may use external image URLs.
                    <img src={entry.cover} alt="" loading="lazy" className={`${coverClass} bg-[var(--card-muted)] object-contain`} />
                  ) : <PostCoverPlaceholder className={`${coverClass} text-xs`} />
                )}
                <span className="min-w-0 break-words">
                  <FormattedText text={entry.title} ranges={entry.text_formats?.title} />
                  {showCover && entry.created_at && (
                    <time dateTime={entry.created_at} className="mt-1.5 block text-sm font-normal text-[var(--text-soft)]">
                      {createdDate.format(new Date(entry.created_at))}
                    </time>
                  )}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

export async function BlogHomeTools({ keyword }: { keyword: string }) {
  const { latest, popular, search } = await readBlogHome(keyword);
  const panel = "min-w-0 rounded-[var(--radius-lg)] border border-[var(--border)] bg-[var(--card)] p-5";
  const heading = "mb-4 text-xl font-semibold";

  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
      <section aria-labelledby="latest-blogs-title" className={panel}>
        <h2 id="latest-blogs-title" className={heading}>最新博客</h2>
        <Links {...latest} showCover empty="暂时没有文章。" />
      </section>
      <div className="grid min-w-0 gap-4 lg:grid-rows-[auto_1fr]">
        <section id="blog-search" aria-labelledby="blog-search-title" className={`scroll-mt-24 ${panel}`}>
          <h2 id="blog-search-title" className={heading}>搜索博客文章</h2>
          <form action="/posts#blog-search" className="flex items-center gap-2" role="search">
            <Input name="q" type="search" aria-label="搜索文章标题" placeholder="输入文章标题"
              defaultValue={keyword} className="min-w-0" maxLength={160} required />
            <Button type="submit" variant="primary" className="shrink-0">搜索</Button>
          </form>
          {search && (
            <div className="mt-4">
              <p className="mb-2 text-sm text-[var(--text-soft)]">「{keyword}」的搜索结果</p>
              <Links {...search} empty="没有找到匹配的文章。" />
            </div>
          )}
        </section>
        <section aria-labelledby="popular-blogs-title" className={`flex flex-col ${panel}`}>
          <h2 id="popular-blogs-title" className={heading}>热门阅读</h2>
          <Links {...popular} empty="暂时没有文章。" />
          <div className="mt-auto pt-4">
            <div id="blog-newsletter" className="scroll-mt-24 border-t border-[var(--border)] pt-3">
              <h3 className="mb-2 text-lg font-semibold">星辰来信</h3>
              <NewsletterForm compact />
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
