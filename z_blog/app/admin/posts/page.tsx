import Link from "next/link";
import { postCategories } from "@/lib/post-categories";
import DeletePostButton from "@/components/admin/delete-post-button";
import { requireRole } from "@/lib/auth/require-user";
// import SubscribeAuthorized from "../subscribe-authorized/subscribe-authorized-client"
export default async function AdminPostsPage() {
    const { supabase } = await requireRole(["admin", "editor"]);

    const { data: posts, error } = await supabase
        .from("posts")
        .select("id, title, slug, status, published_at, created_at, blog_category_id")
        .order("created_at", { ascending: false });

    return (
        <main className="mx-auto max-w-5xl px-6 py-12">
            <div className="mb-8 flex items-center justify-between">
                <h1 className="text-3xl font-bold text-[var(--text)]">管理文章</h1>

                <Link
                    href="/admin/posts/new"
                    className="rounded border px-4 py-2 text-[var(--text)]"
                >
                    New Post
                </Link>
                <Link
                    href="/admin/subscribe-authorized"
                    className="rounded border px-4 py-2 text-[var(--text)]"
                >
                    授权订阅
                </Link>
            </div>

            {error ? (
                <p>加载失败：{error.message}</p>
            ) : !posts || posts.length === 0 ? (
                <p>还没有文章。</p>
            ) : (
                <div className="space-y-4">
                    {posts.map((post) => (
                        <article
                            key={post.id}
                            className="rounded-lg border p-5 text-[var(--text)]"
                        >
                            <div className="flex items-start justify-between gap-4 text-[var(--text)]">
                                <div>
                                    <h2 className="text-xl font-semibold text-[var(--text)]">{post.title}</h2>
                                    <p className="mt-2 text-sm text-[var(--text)]">
                                        slug: {post.slug}
                                    </p>
                                    <p className="mt-1 text-sm text-[var(--text)]">
                                        {post.status === "published" ? "已发布" : "草稿"} · {postCategories.find(({ id }) => id === post.blog_category_id)?.zh ?? "未分类"}
                                    </p>
                                    <p className="mt-1 text-sm text-[var(--text)]">
                                        {post.published_at
                                            ? `published: ${new Date(post.published_at).toLocaleDateString()}`
                                            : `created: ${new Date(post.created_at).toLocaleDateString()}`}
                                    </p>
                                </div>

                                <div className="flex gap-2">
                                    <Link
                                        href={`/posts/${post.slug}`}
                                        className="rounded border px-3 py-2 text-sm"
                                    >
                                        View
                                    </Link>

                                    <Link
                                        href={`/admin/posts/${post.id}/edit`}
                                        className="rounded border px-3 py-2 text-sm"
                                    >
                                        Edit
                                    </Link>


                                    <DeletePostButton
                                        postId={post.id}
                                        postTitle={post.title}
                                    />



                                </div>
                            </div>
                        </article>
                    ))}
                </div>
            )
            }
        </main >
    );
}
