import { readWithTextFormats } from "@/lib/read-text-formats";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PostList, postSummaryFields, type PostSummary } from "@/components/blog/post-list";
import { PageHero, PageSection, PageShell } from "@/components/site/page-shell";
import { ButtonLink } from "@/components/ui/button";
import { postCategories } from "@/lib/post-categories";
import { createClient } from "@/lib/supabase/server";

type CategoryPageProps = { params: Promise<{ category: string }> };

export async function generateMetadata({ params }: CategoryPageProps): Promise<Metadata> {
  const { category } = await params;
  const column = postCategories.find(({ slug }) => slug === category);
  return { title: column ? column.zh : "专栏未找到" };
}

export default async function BlogCategoryPage({ params }: CategoryPageProps) {
  const { category } = await params;
  const column = postCategories.find(({ slug }) => slug === category);
  if (!column) notFound();

  const supabase = await createClient();
  const { data: posts, error } = await readWithTextFormats((includeFormats) => supabase
    .from("posts")
    .select(includeFormats ? `${postSummaryFields}, text_formats` : postSummaryFields)
    .eq("status", "published")
    .eq("blog_category_id", column.id)
    .order("published_at", { ascending: false, nullsFirst: false })
    .order("created_at", { ascending: false })
    .overrideTypes<PostSummary[], { merge: false }>());

  return (
    <PageShell>
      <PageHero title={column.zh} description={column.en}>
        <ButtonLink href="/posts#blog-categories">返回博客专栏</ButtonLink>
      </PageHero>
      <PageSection className="pt-0">
        <PostList posts={posts} error={error} emptyMessage="这个专栏暂时还没有文章。" />
      </PageSection>
    </PageShell>
  );
}
