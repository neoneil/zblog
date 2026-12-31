import { BlogComments } from "@/features/blog-comments/comments";
import { FormattedText } from "@/components/editorial/formatted-text";
import { EditorialMarkdown } from "@/components/editorial/editorial-markdown";
import { PostCoverPlaceholder } from "@/components/blog/post-cover-placeholder";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { postCategories } from "@/lib/post-categories";
import Container from "@/components/site/container";

type PostPageProps = {
  params: Promise<{
    slug: string;
  }>;
};

async function getPostBySlug(rawSlug: string) {
  const slug = decodeURIComponent(rawSlug).trim();
  const supabase = await createClient();

  const { data: post } = await supabase
    .from("posts")
    .select("*")
    .eq("status", "published")
    .eq("slug", slug)
    .single();

  return post;
}

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL!;

export async function generateMetadata(
  { params }: PostPageProps
): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPostBySlug(slug);

  if (!post) {
    return {
      title: "文章未找到",
      description: "未找到请求的文章。",
    };
  }

  const description =
    post.excerpt ||
    post.content.slice(0, 160) ||
    "阅读这篇文章。";

  const url = `${siteUrl}/posts/${post.slug}`;

  return {
    title: post.title,
    description,
    alternates: { canonical: url },
    openGraph: {
      title: post.title,
      description,
      type: "article",
      url,
    },
    twitter: {
      card: "summary_large_image",
      title: post.title,
      description,
    },
  };
}

export default async function PostDetailPage({ params }: PostPageProps) {
  const { slug } = await params;
  const post = await getPostBySlug(slug);

  if (!post) {
    notFound();
  }

  const category = postCategories.find(({ id }) => id === post.blog_category_id);

  return (
    <main className="min-h-screen bg-[var(--bg-soft)] py-12 text-[var(--text)] sm:py-16 lg:py-20">
      <Container>
        <article className="mx-auto max-w-3xl space-y-8">
          <header className="rounded-3xl border border-[var(--border)] bg-[var(--card-muted)] p-6 sm:p-8">
            {category && <p className="mb-3 text-sm font-semibold text-[var(--primary)]">{category.zh}</p>}
            <h1 className="mb-4 text-3xl font-bold sm:text-4xl"><FormattedText text={post.title} ranges={post.text_formats?.title} /></h1>
            <p className="text-sm text-[var(--text-soft)]">
              {new Date(post.published_at ?? post.created_at).toLocaleDateString()}
            </p>
          </header>
          {post.cover_image
            ? <PostImage src={post.cover_image} alt={post.title} />
            : <PostCoverPlaceholder className="aspect-video rounded-2xl border border-[var(--border)]" />}
          {post.audio_url && (
            <section className="space-y-3 rounded-2xl border border-[var(--border)] bg-[var(--card-muted)] p-4 sm:p-5">
              <h2 id="post-audio-title" className="font-semibold">收听文章</h2>
              <audio aria-labelledby="post-audio-title" controls controlsList="nodownload" preload="none" src={post.audio_url} className="w-full">
                当前浏览器不支持音频播放。
              </audio>
            </section>
          )}
          {post.excerpt && <p className="text-lg leading-relaxed text-[var(--text-soft)]"><FormattedText text={post.excerpt} ranges={post.text_formats?.excerpt} /></p>}
          {post.content && <div className="prose prose-lg editorial-prose max-w-none [&_p]:whitespace-pre-line"><EditorialMarkdown content={post.content} ranges={post.text_formats?.content} allowLegacyHtml /></div>}
          {post.middle_image && <PostImage src={post.middle_image} />}
          {post.content_after_image && <div className="prose prose-lg editorial-prose max-w-none [&_p]:whitespace-pre-line"><EditorialMarkdown content={post.content_after_image} ranges={post.text_formats?.content_after_image} allowLegacyHtml /></div>}
          {post.end_image && <PostImage src={post.end_image} />}
        </article>
        <BlogComments target={{ kind: "post", id: post.id, path: `/posts/${encodeURIComponent(post.slug)}` }} />
      </Container>
    </main>
  );
}

function PostImage({ src, alt = "" }: { src: string; alt?: string }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element -- Legacy posts allow external images outside the Next image configuration.
    <img src={src} alt={alt} className="block h-auto w-full rounded-2xl" />
  );
}
