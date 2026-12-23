import "server-only";
import { isMissingTarotSubtitle } from "@/lib/tarot-column";

export async function readWithTextFormats<T extends { error: { code?: string; message: string } | null }>(
  query: (includeFormats: boolean) => PromiseLike<T>,
) {
  const result = await query(true);
  return result.error?.code === "42703" && result.error.message.includes("text_formats") ? query(false) : result;
}

export async function readWithTarotSubtitle<T extends { error: { code?: string; message: string } | null }>(
  query: (includeSubtitle: boolean) => PromiseLike<T>,
) {
  const result = await query(true);
  return isMissingTarotSubtitle(result.error) ? query(false) : result;
}
