import { textStyle, type TextFormats, type TextRange } from "@/lib/editorial-format";

export const tarotSectionNumbers = [1, 2, 3, 4, 5, 6, 7, 8] as const;
export const tarotColumnGold = "text-[#f2ce95]";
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
  subtitle?: string | null;
  importance?: number;
  status: "draft" | "published";
  sections: TarotSection[];
  text_formats?: TextFormats;
};

export function isMissingTarotSubtitle(error: { code?: string; message: string } | null) {
  return Boolean(error && ["42703", "PGRST204"].includes(error.code ?? "") && /\bsubtitle\b/i.test(error.message));
}

export function tarotCardTitleFormats(ranges?: TextRange[]): TextRange[] | undefined {
  return ranges?.map(([start, end, style]) => [start, end, style & ~(textStyle.colorMask | textStyle.sizeMask)]);
}
