import { FormattedText } from "@/components/editorial/formatted-text";
import type { TextFormats } from "@/lib/editorial-format";
import { PostCoverPlaceholder } from "./post-cover-placeholder";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";

export type PostSummary = {
  id: string;
  title: string;
  slug: string;
  excerpt: string | null;
  cover_image: string | null;
  published_at: string | null;
  created_at: string;
  text_formats?: TextFormats;
};

type PostListProps = {
  posts: PostSummary[] | null;
  error: { message: string } | null;
  emptyMessage: string;
};

export const postSummaryFields = "id, title, slug, excerpt, cover_image, published_at, created_at";

export function PostList({ posts, error, emptyMessage }: PostListProps) {
  return (
    error ? (
      <Card>
        <CardContent className="p-6 text-sm text-[var(--danger)]">
          加载失败：{error.message}
        </CardContent>
      </Card>
    ) : !posts || posts.length === 0 ? (
      <Card>
        <CardContent className="p-6 text-sm text-[var(--text-soft)]">
          {emptyMessage}
        </CardContent>
      </Card>
    ) : (
      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
        {posts.map((post) => (
          <article key={post.id}>
            <Link href={`/posts/${post.slug}`} className="group block h-full">
              <Card className="h-full overflow-hidden bg-[var(--card)] hover:-translate-y-1 hover:shadow-[var(--shadow-md)]">
                {post.cover_image ? (
                  <div className="aspect-video overflow-hidden border-b border-[var(--border)] bg-[var(--bg-soft)]">
                    {/* eslint-disable-next-line @next/next/no-img-element -- Post covers can be user-provided remote URLs outside configured Next image hosts. */}
                    <img
                      src={post.cover_image}
                      alt={post.title}
                      className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                    />
                  </div>
                ) : <PostCoverPlaceholder className="aspect-video border-b border-[var(--border)]" />}

                <CardContent className="p-5">
                  <Badge variant="secondary">
                    {post.published_at
                      ? new Date(post.published_at).toLocaleDateString()
                      : new Date(post.created_at).toLocaleDateString()}
                  </Badge>
                  <h2 className="mt-4 text-xl font-semibold text-[var(--text)] transition group-hover:text-[var(--primary)]">
                    <FormattedText text={post.title} ranges={post.text_formats?.title} />
                  </h2>
                  {post.excerpt ? (
                    <p className="mt-3 text-sm leading-6 text-[var(--text-soft)]">
                      <FormattedText text={post.excerpt} ranges={post.text_formats?.excerpt} />
                    </p>
                  ) : null}
                  <p className="mt-5 text-sm font-semibold text-[var(--primary)]">
                    阅读更多 →
                  </p>
                </CardContent>
              </Card>
            </Link>
          </article>
        ))}
      </div>
    )
  );
}
