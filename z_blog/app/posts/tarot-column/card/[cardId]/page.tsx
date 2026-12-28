import { notFound, redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { tarotColumnPath } from "@/lib/tarot-column";
import { thothStoryOrder } from "@/lib/thoth-story-order";

export default async function TarotStoryByCard({ params }: { params: Promise<{ cardId: string }> }) {
  const { cardId } = await params;
  const order = thothStoryOrder(cardId);
  if (!order) notFound();

  const supabase = await createClient();
  const { data, error } = await supabase.from("tarot_column_articles")
    .select("id").eq("series_order", order).eq("status", "published").maybeSingle();

  if (error) throw error;
  if (!data) notFound();
  redirect(`${tarotColumnPath}/${data.id}`);
}
