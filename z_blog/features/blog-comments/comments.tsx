import { getProfileRole } from "@/lib/auth/current-user";
import { createClient } from "@/lib/supabase/server";
import { readServerUser } from "@/lib/supabase/server-reads";
import { deleteBlogComment, publishBlogComment, type CommentTarget } from "./actions";
import { CommentThread } from "./thread";

export async function BlogComments({ target }: { target: CommentTarget }) {
  const supabase = await createClient();
  const column = target.kind === "post" ? "post_id" : "tarot_article_id";
  const [{ user }, { data, error }] = await Promise.all([
    readServerUser(supabase),
    supabase.from("blog_comments").select("id,author_label,body,created_at")
      .eq(column, target.id).order("created_at", { ascending: false }).order("id", { ascending: false }),
  ]);

  const isAdmin = user && await getProfileRole(supabase, user.id) === "admin";

  return (
    <CommentThread
      comments={data ?? []}
      available={!error}
      signedIn={Boolean(user)}
      loginHref={`/login?next=${encodeURIComponent(target.path + "#blog-comments")}`}
      deleteCommentAction={isAdmin ? deleteBlogComment.bind(null, target) : undefined}
      publish={publishBlogComment.bind(null, target)}
    />
  );
}
