import { notFound } from "next/navigation";
import { PolicyView } from "@/features/policies/policy-view";
import policies from "@/features/policies/content.json";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return policies.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const policy = policies.find((entry) => entry.slug === slug);
  if (!policy) notFound();
  return {
    title: `${policy.title.zh} · ${policy.title.en}`,
    robots: { index: false },
  };
}

export default async function PolicyPage({ params }: Props) {
  const { slug } = await params;
  const policy = policies.find((entry) => entry.slug === slug);
  if (!policy) notFound();
  return <PolicyView policy={policy} />;
}
