import "server-only";

export async function readWithTextFormats<T extends { error: { code?: string; message: string } | null }>(
  query: (includeFormats: boolean) => PromiseLike<T>,
) {
  const result = await query(true);
  return result.error?.code === "42703" && result.error.message.includes("text_formats") ? query(false) : result;
}
