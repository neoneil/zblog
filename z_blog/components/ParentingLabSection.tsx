import { FeatureCard } from "@/components/site/feature-card";
import { Card, CardContent } from "@/components/ui/card";
import NewsletterEntry from "@/components/site/newsletter-entry";

const cards = [
  {
    title: "Ask Tarot",
    href: "/parentinglab/asktarotmom",
    adminHref: "/parentinglab/asktarotmom",
    badge: "塔罗",
    description:
      "用塔罗式提问整理情绪、关系与选择。",
  },
  {
    title: "The Art of Tarot",
    href: "/parentinglab/healingdaily",
    adminHref: "/parentinglab/healingdaily/videos",
    badge: "疗愈",
    description:
      "观看已发布的疗愈视频，探索日常练习与情绪照顾。",
  },
  {
    title: "The Tarot Archive ",
    href: "/parentinglab/musictherapy",
    adminHref: "/admin/tarot-gallery",
    badge: "素材",
    description:
      "管理员可进入图片知识库与飞书文档入口，集中查看当前整理好的素材资产。",
  },
];

type ParentingLabSectionProps = {
  isAdmin?: boolean;
  includeNewsletter?: boolean;
};

export default function ParentingLabSection({
  isAdmin = false,
  includeNewsletter = true,
}: ParentingLabSectionProps) {
  return (
    <section className="py-8 sm:py-10">
      <Card className="overflow-hidden bg-[color:var(--card)]/94">
        <CardContent
          className={`grid gap-5 p-5 sm:p-6 ${includeNewsletter ? "lg:grid-cols-[1fr_320px]" : ""}`}
        >
          <div className="grid gap-4 md:grid-cols-3">
            {cards.map((card) => (
              <FeatureCard
                key={card.title}
                title={card.title}
                description={card.description}
                href={isAdmin ? card.adminHref : card.href}
                badge={card.badge}
                meta={isAdmin ? "Admin" : "Front"}
              />
            ))}
          </div>

          {includeNewsletter && <ParentingNewsletter />}
        </CardContent>
      </Card>
    </section>
  );
}

export function ParentingNewsletter() {
  return <NewsletterEntry />;
}
