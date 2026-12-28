"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { readServerUser } from "@/lib/supabase/server-reads";
import groups from "./data.json";
import { weatherReflectionDay } from "./reflection-data";

type Result = { status: "ok"; answer: string } | { status: "sign-in" | "invalid" | "unavailable" };

export async function getTodayWeatherAnswer(moodId: number): Promise<Result> {
  const supabase = await createClient();
  const { user, unavailable } = await readServerUser(supabase);
  if (!user) return { status: unavailable ? "unavailable" : "sign-in" };
  if (!Number.isInteger(moodId) || moodId < 1) return { status: "invalid" };

  const { data, error } = await supabase.from("weather_reflections").select("answer")
    .eq("user_id", user.id).eq("entry_date", weatherReflectionDay()).eq("mood_id", moodId).maybeSingle();
  return error ? { status: "unavailable" } : { status: "ok", answer: data?.answer ?? "" };
}

export async function saveTodayWeatherAnswer(moodId: number, value: string): Promise<Result> {
  const mood = groups.flatMap(({ items }) => items).find(({ id }) => id === moodId);
  const answer = typeof value === "string" ? value.trim() : "";
  if (!mood || !answer || answer.length > 2000) return { status: "invalid" };

  const supabase = await createClient();
  const { user, unavailable } = await readServerUser(supabase);
  if (!user) return { status: unavailable ? "unavailable" : "sign-in" };

  const { error } = await supabase.from("weather_reflections").upsert({
    user_id: user.id, entry_date: weatherReflectionDay(), mood_id: mood.id,
    mood: mood.mood, question: mood.question, answer, updated_at: new Date().toISOString(),
  }, { onConflict: "user_id,entry_date,mood_id" });
  if (error) return { status: "unavailable" };
  revalidatePath("/account");
  return { status: "ok", answer };
}
