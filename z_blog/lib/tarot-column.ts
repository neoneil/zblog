import type { TextFormats } from "@/lib/editorial-format";

export const tarotSectionNumbers = [1, 2, 3, 4, 5, 6, 7, 8] as const;
export const tarotColumnPath = "/posts/tarot-column";
export const tarotColumnAdminPath = "/admin/tarot-column";
export const tarotArticleId = /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;

export type TarotSection = {
  image: string | null;
  audio: string | null;
  text: string;
};

export type TarotArticle = {
  id: string;
  title: string;
  importance?: number;
  status: "draft" | "published";
  sections: TarotSection[];
  text_formats?: TextFormats;
};
