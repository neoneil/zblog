import { tarotColumnGold } from "@/lib/tarot-column";
import Image from "next/image";
import { siteImage, siteImages } from "@/lib/site-images";
import { BlogCategoryGrid } from "@/components/blog/blog-category-grid";
import { BlogHomeTools } from "@/components/blog/blog-home-tools";
import { PageSection, PageShell } from "@/components/site/page-shell";
import { ButtonLink } from "@/components/ui/button";

type PostsPageProps = {
  searchParams: Promise<{
    q?: string;
  }>;
};

export default async function PostsPage({ searchParams }: PostsPageProps) {
  const { q } = await searchParams;
  const keyword = typeof q === "string" ? q.trim().slice(0, 160) : "";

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
      <PageSection>
        <BlogHomeTools keyword={keyword} />
      </PageSection>

      <PageSection className="pt-0">
        <TarotColumn />
        <BlogCategoryGrid />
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
        <p className={`text-sm font-semibold ${tarotColumnGold}`}>王牌专栏 ·原创系列故事</p>
        <h2 className="text-2xl font-semibold leading-tight lg:text-4xl">透特小熊之旅 · 78张牌 · N个人性秘密</h2>
        <p className="text-sm leading-relaxed lg:text-base">
          跟随小熊的脚步，探索透特塔罗的智慧。
          <br />
          在象征与故事中，认识透特塔罗，遇见更真实的自己。
        </p>
        <ButtonLink href="/posts/tarot-column" variant="primary">
          进入专栏
        </ButtonLink>
      </div>
    </div>
  );
}
