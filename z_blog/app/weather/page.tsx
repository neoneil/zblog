import { SiteBanner } from "@/components/site/site-banner";
import { PageSection, PageShell } from "@/components/site/page-shell";
import { ButtonLink } from "@/components/ui/button";
import Weather from "@/features/weather/weather";

export const metadata = { title: "Weather · 小熊的78种心灵天气" };

export default async function WeatherPage({ searchParams }: { searchParams: Promise<{ mood?: string | string[] }> }) {
  const { mood } = await searchParams;
  const initialMood = typeof mood === "string" && /^[1-9][0-9]*$/.test(mood) ? Number(mood) : undefined;
  return (
    <PageShell>
      <PageSection>
        <SiteBanner name="weather-hero" className="mb-4 sm:mb-6" />
        <div className="mx-auto max-w-5xl">
          <ButtonLink href="/" variant="ghost">返回首页</ButtonLink>
        </div>
        <Weather key={initialMood ?? "default"} initialMood={initialMood} />
      </PageSection>
    </PageShell>
  );
}
