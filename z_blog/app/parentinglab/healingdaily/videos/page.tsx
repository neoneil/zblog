import { siteImage } from "@/lib/site-images";
import { shopProducts } from "@/features/services/lib/physical-products";
import { videoCourseSlugs } from "@/features/services/lib/catalog";
import AstrologyVideoHub from "@/features/video/components/astrology-video-hub";

export const metadata = {
  title: "占星影像 · Astrology Videos",
  description: "Stellarnests 频道、小说影像与原创占星视频。",
};

export default async function HealingDailyVideosPage() {
  const catalog = await shopProducts();
  const courses = videoCourseSlugs.flatMap((slug) => {
    const course = catalog.find((product) => product.slug === slug);
    return course ? [{ ...course, image: siteImage(slug) }] : [];
  });
  return <AstrologyVideoHub courses={courses} />;
}
