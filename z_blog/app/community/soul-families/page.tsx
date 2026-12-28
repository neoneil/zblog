import { PageSection, PageShell } from "@/components/site/page-shell";
import { SoulQuiz } from "@/features/soul-quiz/soul-quiz";

export const metadata = { title: "星辰灵魂家族 · Stellar Soul Families" };

export default function SoulFamiliesPage() {
  return <PageShell><PageSection><SoulQuiz /></PageSection></PageShell>;
}
