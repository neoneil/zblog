"use client";

import Link from "next/link";
import Container from "@/components/site/container";
import { PageShell } from "@/components/site/page-shell";
import { LanguageToggle } from "@/components/site/preference-controls";
import { usePreferences, type LocalizedCopy } from "@/components/site/preferences-provider";

type PolicyLink = { slug: string; title: LocalizedCopy };

type PolicySection = {
  number?: string;
  heading?: LocalizedCopy;
  paragraphs: LocalizedCopy[];
  table?: LocalizedCopy[][];
};

type Policy = PolicyLink & {
  effectiveDate?: LocalizedCopy;
  operator?: LocalizedCopy;
  sections: PolicySection[];
};

export function PolicyView({ policy, links }: { policy?: Policy; links?: PolicyLink[] }) {
  const { language, t } = usePreferences();
  const indexTitle = t({ zh: "网站条款与政策", en: "Terms and policies" });

  return (
    <PageShell>
      <Container>
        <div className="mx-auto max-w-4xl py-8 sm:py-12">
          {policy && <Link className="text-sm text-[var(--primary)] hover:underline" href="/policies">← {indexTitle}</Link>}
          <header className="my-5 flex items-start justify-between gap-4 border-b border-[var(--border)] pb-6">
            <div className="min-w-0">
              <h1 className="break-words text-3xl font-semibold text-[var(--heading)] sm:text-4xl">
                {policy ? t(policy.title) : indexTitle}
              </h1>
              {policy?.effectiveDate && <p className="mt-3 text-sm text-[var(--text-soft)]">{t(policy.effectiveDate)}</p>}
              {policy?.operator && <p className="mt-2 text-sm text-[var(--text-soft)]">{t(policy.operator)}</p>}
            </div>
            <LanguageToggle />
          </header>
          {policy ? (
            <article lang={language === "zh" ? "zh-CN" : "en"} className="space-y-8 rounded-[var(--radius-lg)] border border-[var(--border)] bg-[var(--card)] p-5 sm:p-8">
              {policy.sections.map((section, index) => (
                <section key={index} className="space-y-3">
                  {section.heading && (
                    <h2 className="text-xl font-semibold text-[var(--heading)]">
                      {section.number && <span className="mr-2 text-[var(--primary)]">{section.number}</span>}
                      {t(section.heading)}
                    </h2>
                  )}
                  {section.paragraphs.map((paragraph, i) => (
                    <p key={i} className="whitespace-pre-line break-words leading-8 text-[var(--text-soft)]">{t(paragraph)}</p>
                  ))}
                  {section.table && (
                    <div className="overflow-x-auto">
                      <table className="w-full border-collapse text-left text-sm">
                        <thead>
                          <tr>{section.table[0].map((cell, i) => <th key={i} scope="col" className="border border-[var(--border)] p-3">{t(cell)}</th>)}</tr>
                        </thead>
                        <tbody>
                          {section.table.slice(1).map((row, i) => (
                            <tr key={i}>{row.map((cell, j) => <td key={j} className="border border-[var(--border)] p-3">{t(cell)}</td>)}</tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </section>
              ))}
            </article>
          ) : (
            <ul className="grid gap-3 sm:grid-cols-2">
              {links?.map((link) => (
                <li key={link.slug}>
                  <Link href={`/policies/${link.slug}`} className="block rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--card)] p-4 text-[var(--heading)] hover:text-[var(--primary)]">
                    {t(link.title)}
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      </Container>
    </PageShell>
  );
}
