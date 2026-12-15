import { readWithTextFormats } from "@/lib/read-text-formats";
import Image from "next/image";
import { siteImage, siteImages } from "@/lib/site-images";
import { BlogCategoryGrid } from "@/components/blog/blog-category-grid";
import { PostList, postSummaryFields, type PostSummary } from "@/components/blog/post-list";
import { PageHero, PageSection, PageShell } from "@/components/site/page-shell";
import { Button, ButtonLink } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { createClient } from "@/lib/supabase/server";

type PostsPageProps = {
  searchParams: Promise<{
    q?: string;
  }>;
};

export default async function PostsPage({ searchParams }: PostsPageProps) {
  const { q } = await searchParams;
  const keyword = q?.trim() ?? "";

  const supabase = await createClient();

  const { data: posts, error } = await readWithTextFormats((includeFormats) => {
    const query = supabase.from("posts")
      .select(includeFormats ? `${postSummaryFields}, text_formats` : postSummaryFields)
      .eq("status", "published")
      .order("published_at", { ascending: false });

    return (keyword
      ? query.or(`title.ilike.%${keyword}%,excerpt.ilike.%${keyword}%,content.ilike.%${keyword}%`)
      : query).overrideTypes<PostSummary[], { merge: false }>();
  });

  return (
    <PageShell>
      <PageSection className="pb-0">
        <Image
          src={siteImage("blog")}
          alt=""
          width={siteImages.blog.width}
          height={siteImages.blog.height}
          sizes="(max-width: 1280px) 100vw, 1280px"
          className="block h-auto w-full rounded-[var(--radius-lg)]"
          preload
        />
      </PageSection>
      <PageHero
        title="星辰之巢博客"
        description="在塔罗、占星与故事之间，探索情感、命运与自我的无限可能。"
      >
        <form action="/posts" className="flex flex-col gap-3 sm:flex-row">
          <Input
            type="text"
            name="q"
            defaultValue={keyword}
            placeholder="搜索文章..."
            className="bg-[var(--card)]"
          />
          <Button type="submit" variant="primary" className="sm:w-28">
            搜索
          </Button>
        </form>
      </PageHero>

      <PageSection className="pt-0">
        <TarotColumn />
        <BlogCategoryGrid />
      </PageSection>

      <PageSection className="pt-0">
        <div id="blog-articles" className="scroll-mt-24" />
        {keyword ? (
          <p className="mb-6 text-sm text-[var(--text-soft)]">
            搜索结果：
            <span className="font-medium text-[var(--text)]">{keyword}</span>
          </p>
        ) : null}

        <PostList posts={posts} error={error} emptyMessage="没有找到文章。" />
      </PageSection>
    </PageShell>
  );
}

function TarotColumn() {
  const image = siteImages["tarot-column"];

  return (
    <div className="relative isolate overflow-hidden rounded-[var(--radius-lg)] bg-[var(--card)]">
      <Image
        src={siteImage("tarot-column")}
        alt=""
        width={image.width}
        height={image.height}
        sizes="(max-width: 1280px) 100vw, 1280px"
        className="block h-auto w-full"
      />
      <div className="space-y-3 bg-[#21152e] px-6 py-6 text-[#fff3da] md:absolute md:inset-y-0 md:left-0 md:flex md:w-2/3 md:flex-col md:items-start md:justify-center md:bg-transparent md:bg-gradient-to-r md:from-[#21152e]/95 md:via-[#21152e]/80 md:to-transparent md:px-8 lg:px-12">
        <p className="text-sm font-semibold text-[#f2ce95]">王牌专栏 系列连载</p>
        <h2 className="text-2xl font-semibold leading-tight lg:text-4xl">78张塔罗，78个人性的秘密</h2>
        <p className="text-sm leading-relaxed lg:text-base">
          每一张塔罗牌，都是一面人性的镜子。
          <br />
          在象征与故事中，遇见更真实的自己。
        </p>
        <ButtonLink href="/posts/tarot-column" variant="primary">
          进入专栏
        </ButtonLink>
      </div>
    </div>
  );
}
