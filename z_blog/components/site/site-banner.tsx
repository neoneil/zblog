import Image from "next/image";
import { siteImage, siteImages, type SiteImageName } from "@/lib/site-images";

export function SiteBanner({ name, className = "" }: { name: SiteImageName; className?: string }) {
  const { width, height } = siteImages[name];
  return (
    <Image src={siteImage(name)} alt="" width={width} height={height}
      sizes="(max-width: 1280px) 100vw, 1280px"
      className={`block h-auto w-full rounded-[var(--radius-md)] ${className}`} />
  );
}
