import { notFound, permanentRedirect } from "next/navigation";

export default async function NovelArchivePage({
  params,
}: {
  params: Promise<{ section: string }>;
}) {
  const { section } = await params;
  if (section !== "characters") notFound();
  permanentRedirect("/tarot-novel#characters");
}
