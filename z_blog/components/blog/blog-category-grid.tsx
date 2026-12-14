import Image from "next/image";
import Link from "next/link";
import { postCategories } from "@/lib/post-categories";
import { siteImage, siteImages } from "@/lib/site-images";

export function BlogCategoryGrid() {
  return (
    <section id="blog-categories" aria-labelledby="blog-categories-title" className="mt-10 scroll-mt-24">
      <h2 id="blog-categories-title" className="mb-5 text-2xl font-semibold text-[var(--text)]">
        十大博客专栏
      </h2>
      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-5 lg:grid-cols-5">
        {postCategories.map(({ id, slug, zh }) => {
          const asset = `blog-category-${id}` as const;
          const { width, height } = siteImages[asset];
          return (
            <li key={id}>
              <Link
                href={`/posts/category/${slug}`}
                className="group flex h-full flex-col overflow-hidden rounded-[var(--radius-lg)] border border-[var(--border)] bg-[var(--card)] transition hover:border-[var(--primary)] hover:shadow-[var(--shadow-md)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--primary)] motion-safe:hover:-translate-y-1"
              >
                <div className="overflow-hidden">
                  <Image
                    src={siteImage(asset)}
                    alt=""
                    width={width}
                    height={height}
                    sizes="(max-width: 639px) 50vw, (max-width: 1023px) 33vw, 240px"
                    className="block h-auto w-full transition-transform duration-500 motion-safe:group-hover:scale-105"
                  />
                </div>
                <h3 className="px-3 py-4 text-center text-sm font-semibold group-hover:text-[var(--primary)] sm:text-base">
                  {zh}
                </h3>
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
