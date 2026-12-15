import { FeatureCard } from "@/components/site/feature-card";
import { PageHero, PageSection, PageShell } from "@/components/site/page-shell";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { requireRole } from "@/lib/auth/require-user";

const adminCards = [
  {
    title: "王牌专栏管理",
    description: "编辑与发布 78 张塔罗的人性主题文章，上传分段图片和 MP3。",
    href: "/admin/tarot-column",
    badge: "Content",
  },
  {
    title: "文章管理",
    description: "上传、编辑和发布站内博客文章，统一维护内容库。",
    href: "/admin/posts",
    badge: "Content",
  },
  {
    title: "用户权限",
    description: "临时为指定用户配置访问权益，用于内部测试与运营处理。",
    href: "/admin/subscribe-authorized",
    badge: "Access",
  },
  {
    title: "AI 提示词",
    description: "维护视频脚本与 AI 生成流程中使用的提示词模板。",
    href: "/admin/ai-video-prompt",
    badge: "AI",
  },
  {
    title: "视频管理",
    description: "上传 R2 视频与封面，管理发布状态，并同步写入 Supabase videos 表。",
    href: "/admin/videos",
    badge: "Video",
  },
  {
    title: "飞书文档",
    description: "查看已整理的 Markdown 文档版本，并与 R2 图片素材进行对应展示。",
    href: "/feishu-docs",
    badge: "Docs",
  },
  {
    title: "图片知识库",
    description: "按目录层级浏览 R2 中的原始图片素材，支持大图预览。",
    href: "/admin/tarot-gallery",
    badge: "Gallery",
  },
];

export default async function AdminPage() {
  const { profile } = await requireRole(["admin", "editor"]);

  return (
    <PageShell>
      <PageHero
        eyebrow="Admin Console"
        title="管理后台"
        description="集中管理内容、视频、素材和测试权限。页面只做本地结构整理，不会修改远程数据库。"
        aside={
          <Card className="bg-[var(--card-soft)]">
            <CardContent className="p-5">
              <Badge variant="outline">当前身份</Badge>
              <p className="mt-4 truncate text-sm font-medium text-[var(--text)]">
                {profile.email}
              </p>
              <p className="mt-2 text-sm text-[var(--text-soft)]">
                Role: {profile.role}
              </p>
            </CardContent>
          </Card>
        }
      />

      <PageSection className="pt-0">
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {profile.role === "admin" && (
            <FeatureCard title="实物商品管理" description="管理奥秘商店的商品图片、双语标题与 STARS 定价。" href="/admin/products" badge="Shop" meta="仅管理员" />
          )}
          {profile.role === "admin" && (
            <FeatureCard title="数字商品管理" description="管理数字商品的双语内容、图片与澳元定价。" href="/admin/digital-products" badge="Shop" meta="仅管理员" />
          )}
          {profile.role === "admin" && (
            <FeatureCard title="塔罗在线咨询定价" description="管理 30、45、60 和 90 分钟的 AUD 价格。" href="/admin/tarot-reading" badge="Shop" meta="仅管理员" />
          )}
          {profile.role === "admin" && (
            <FeatureCard title="邮件塔罗套餐定价" description="管理 1 题、最多 3 题和最多 6 题的 AUD 套餐价格。" href="/admin/email-tarot" badge="Shop" meta="仅管理员" />
          )}
          {profile.role === "admin" && (
            <FeatureCard title="沙龙与活动" description="管理活动、价格、发布时间与报名名单，审核并确认名额。" href="/admin/events" badge="Events" meta="仅管理员" />
          )}
          {profile.role === "admin" && (
            <FeatureCard title="会员与充值订单" description="查看 Stripe 充值记录与支付状态。" href="/admin/billing" badge="Billing" meta="仅管理员" />
          )}
          {profile.role === "admin" && (
            <FeatureCard title="欢迎邮件" description="编辑 Newsletter 双语欢迎信、图片及出生星盘跳转链接。" href="/admin/newsletter" badge="Newsletter" meta="仅管理员" />
          )}
          {profile.role === "admin" && (
            <FeatureCard title="小说更新" description="编写双语小说章节，添加 YouTube 视频并管理草稿和发布状态。" href="/admin/novel" badge="Novel" meta="仅管理员" />
          )}
          {profile.role === "admin" && (
            <FeatureCard
              title="网页布局和会员详情"
              description="查看 STELLARNESTS 首页架构、会员权益、收费草稿与支付邮件流程。仅为规划预览，不修改现有配置。"
              href="/admin/site-plan"
              badge="Planning"
              meta="仅管理员"
            />
          )}
          {adminCards.map((card) => (
            <FeatureCard key={card.href} {...card} meta="管理" />
          ))}
        </div>
      </PageSection>
    </PageShell>
  );
}
