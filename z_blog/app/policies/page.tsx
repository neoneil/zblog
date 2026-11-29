import { PolicyView } from "@/features/policies/policy-view";
import policies from "@/features/policies/content.json";

export const metadata = {
  title: "网站条款与政策 · Terms and Policies",
  robots: { index: false },
};

export default function PoliciesPage() {
  return <PolicyView links={policies.map(({ slug, title }) => ({ slug, title }))} />;
}
