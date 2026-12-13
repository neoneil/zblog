"use client";

import Link from "next/link";
import { siteNavigation } from "./navigation-data";
import { usePreferences, type LocalizedCopy } from "./preferences-provider";
import styles from "./footer-navigation.module.css";
import glowStyles from "./navigation-link.module.css";

export default function FooterNavigation({ policies }: { policies: { slug: string; title: LocalizedCopy }[] }) {
  const { language, t } = usePreferences();

  return (
    <nav aria-label={t({ zh: "页脚导航", en: "Footer navigation" })}>
      <ul className={styles.directLinks}>
        {siteNavigation.filter((entry) => !entry.children).map((entry) => (
          <li key={entry.id}>
            <Link className={glowStyles.link} href={entry.href!}>
              {t(entry.id === "community" ? { zh: "我的社区", en: "My Community" } : entry.label)}
            </Link>
          </li>
        ))}
        <li>
          <Link className={glowStyles.link} href="/posts">{t({ zh: "我的博客", en: "My Blog" })}</Link>
        </li>
      </ul>
      <div className={styles.groups}>
        {siteNavigation.filter((entry) => entry.children).map((entry) => (
          <section key={entry.id} aria-labelledby={`footer-${entry.id}`}>
            <h3 id={`footer-${entry.id}`} className={styles.title}>
              {t(entry.label)}
            </h3>
            <ul className={styles.children}>
              {entry.children!.filter((child) => !child.navbarOnly).map((child) => (
                <li key={child.href}>
                  <Link className={glowStyles.link} href={child.localizedQuery ? `${child.href}?lang=${language}` : child.href}>
                    {t(child.label)}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ))}
        <section aria-labelledby="footer-policies">
          <h3 id="footer-policies" className={styles.title}>
            <Link className={glowStyles.link} href="/policies">
              {t({ zh: "网站条款与政策", en: "Terms and Conditions" })}
            </Link>
          </h3>
          <ul className={styles.children}>
            {policies.map(({ slug, title }) => (
              <li key={slug}>
                <Link className={glowStyles.link} href={`/policies/${slug}`}>{t(title)}</Link>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </nav>
  );
}
