import "server-only";
import type { createClient } from "@/lib/supabase/server";

export type WeatherReflection = {
  entry_date: string;
  mood_id: number;
  mood: string;
  question: string;
  answer: string;
};

const dayFormat = new Intl.DateTimeFormat("en-CA", {
  timeZone: "Australia/Sydney", year: "numeric", month: "2-digit", day: "2-digit",
});

export function weatherReflectionDay() {
  const parts = dayFormat.formatToParts();
  return ["year", "month", "day"].map((type) => parts.find((part) => part.type === type)?.value).join("-");
}

export async function loadWeatherReflections(supabase: Awaited<ReturnType<typeof createClient>>, userId: string) {
  const records: WeatherReflection[] = [];
  const pageSize = 500;
  for (let start = 0; ; start += pageSize) {
    const { data, error } = await supabase.from("weather_reflections")
      .select("entry_date,mood_id,mood,question,answer").eq("user_id", userId)
      .order("entry_date", { ascending: false }).order("mood_id").range(start, start + pageSize - 1);
    if (error) return { records, unavailable: true };
    records.push(...data);
    if (data.length < pageSize) return { records, unavailable: false };
  }
}
