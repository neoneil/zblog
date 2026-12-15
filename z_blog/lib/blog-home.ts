import "server-only";

import { isMissingBlogImportance } from "@/lib/blog-importance";
import type { TextFormats } from "@/lib/editorial-format";
import { createClient } from "@/lib/supabase/server";
import { tarotColumnPath, type TarotSection } from "@/lib/tarot-column";

type BlogRow = {
  id: string;
  slug?: string;
  title: string;
  created_at: string;
  text_formats?: TextFormats;
  cover_image?: string | null;
  sections?: TarotSection[];
  importance?: number;
};
type BlogListKind = "latest" | "popular" | "search";
export type BlogHomeEntry = BlogRow & { href: string; cover: string | null };

export async function readBlogHome(keyword: string) {
  const db = await createClient();
  const titlePattern = `%${keyword.replace(/[\\%_]/g, "\\$&")}%`;

  async function readList(kind: BlogListKind) {
    const limit = kind === "popular" ? 4 : 3;
    const get = (tarot: boolean, includeImportance: boolean) => {
      const cover = kind === "latest" ? (tarot ? ",sections" : ",cover_image") : "";
      const slug = tarot ? "" : ",slug";
      const score = includeImportance ? ",importance" : "";
      let query = db.from(tarot ? "tarot_column_articles" : "posts")
        .select(`id,title,created_at,text_formats${cover}${slug}${score}`)
        .eq("status", "published");
      if (kind === "search") query = query.ilike("title", titlePattern);
      if (includeImportance) query = query.order("importance", { ascending: false });
      query = query.order("created_at", { ascending: false, nullsFirst: false }).order("id");
      if (kind !== "search") query = query.limit(limit);
      return query.overrideTypes<BlogRow[], { merge: false }>();
    };

    async function source(tarot: boolean) {
      const result = await get(tarot, kind === "popular");
      return kind === "popular" && isMissingBlogImportance(result.error) ? get(tarot, false) : result;
    }

    const [general, tarot] = await Promise.all([source(false), source(true)]);
    const entries = [
      ...(general.data ?? []).map((post) => ({ ...post, href: `/posts/${post.slug}`, cover: post.cover_image ?? null })),
      ...(tarot.data ?? []).map((post) => ({
        ...post, href: `${tarotColumnPath}/${post.id}`,
        cover: post.sections?.find(({ image }) => image)?.image ?? null,
      })),
    ].sort((a, b) =>
      (kind === "popular" ? (b.importance ?? 0) - (a.importance ?? 0) : 0) ||
      (Date.parse(b.created_at) || 0) - (Date.parse(a.created_at) || 0) ||
      a.href.localeCompare(b.href),
    );

    return { entries: kind === "search" ? entries : entries.slice(0, limit), error: Boolean(general.error || tarot.error) };
  }

  const [latest, popular, search] = await Promise.all([
    readList("latest"), readList("popular"), keyword ? readList("search") : null,
  ]);

  return { latest, popular, search };
}
