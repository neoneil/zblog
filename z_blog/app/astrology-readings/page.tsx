import Container from "@/components/site/container";
import { PageShell } from "@/components/site/page-shell";
import { AstrologyCalculatorCollection } from "@/components/site/home-tool-sections";

export const metadata = { title: "占星在线测算 · Online Astrology Tools" };

export default function AstrologyReadingsPage() {
  return (
    <PageShell>
      <Container>
        <AstrologyCalculatorCollection />
      </Container>
    </PageShell>
  );
}
