"use client";

import { useMemo, useRef, useState } from "react";
import ReactMarkdown from "react-markdown";
import rehypeRaw from "rehype-raw";
import remarkGfm from "remark-gfm";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import type { FeishuDoc } from "@/features/feishu-docs/lib/feishu-docs";
import { usePreferences } from "@/components/site/preferences-provider";
import { tarotDeck } from "@/lib/tarot/full-deck";

type FeishuDocsClientProps = {
  documents: FeishuDoc[];
  categories: string[];
};

const courtCategory = "宫廷牌";

function matchesCategory(document: FeishuDoc, category: string) {
  if (category === "全部") return true;
  if (category === courtCategory) return /^(权杖|圣杯|宝剑|星币)(侍从|骑士|皇后|国王)$/.test(document.cardName);
  return document.category === category;
}

function getCategoryLabel(category: string) {
  if (category === "大牌") return "Major Arcana";
  if (category.startsWith("小牌")) return "Minor Arcana";
  return "Knowledge File";
}

function getCleanMarkdown(markdown: string) {
  return markdown.replace(/^#\s+.+$/m, "").trim();
}

export function FeishuDocsClient({
  documents,
  categories,
}: FeishuDocsClientProps) {
  const { t, language } = usePreferences();
  const categoryLabel = (category: string) => language === "zh" ? category : ({ "全部": "All", [courtCategory]: "Court Cards", "大牌": "Major Arcana", "小牌-火": "Minor Arcana · Fire", "小牌-水": "Minor Arcana · Water", "小牌-风": "Minor Arcana · Air", "小牌-土": "Minor Arcana · Earth" }[category] ?? getCategoryLabel(category));
  const documentTitle = (doc: FeishuDoc) => {
    const clean = (value: string) => value.replace(/^[\d\s]+/, "").replace(/[✅️*]/g, "").trim();
    return language === "zh" ? doc.title : doc.titleEn ?? tarotDeck.find((card) => clean(card.nameCn) === clean(doc.cardName) || clean(card.nameCn) === clean(doc.title))?.name ?? doc.title;
  };
  const [activeId, setActiveId] = useState(documents[0]?.id ?? "");
  const [activeCategory, setActiveCategory] = useState("全部");
  const contentScrollRef = useRef<HTMLDivElement>(null);

  const filteredDocuments = useMemo(
    () => documents.filter((document) => matchesCategory(document, activeCategory)),
    [activeCategory, documents],
  );

  const activeDocument =
    filteredDocuments.find((document) => document.id === activeId) ??
    filteredDocuments[0] ??
    documents[0];

  const groupedDocuments = useMemo(
    () =>
      categories.map((category) => ({
        category,
        documents: filteredDocuments.filter((document) => document.category === category),
      })),
    [categories, filteredDocuments],
  );

  function scrollToDocumentSection(sectionId: string) {
    const scrollContainer = contentScrollRef.current;
    const target = document.getElementById(sectionId);

    if (!scrollContainer || !target) return;

    const containerRect = scrollContainer.getBoundingClientRect();
    const targetRect = target.getBoundingClientRect();
    const offset = targetRect.top - containerRect.top + scrollContainer.scrollTop - 16;

    scrollContainer.scrollTo({
      top: offset,
      behavior: "smooth",
    });
  }

  return (
    <div className="grid gap-5 lg:grid-cols-[320px_minmax(0,1fr)] lg:items-start">
      <aside className="lg:sticky lg:top-6 lg:h-[calc(100vh-3rem)]">
        <Card className="overflow-hidden bg-[var(--card)]">
          <CardHeader className="items-start gap-3 border-b border-[var(--border)] pb-5">
            <div>
              <CardTitle className="text-2xl font-bold">{t({ zh: "目录", en: "Contents" })}</CardTitle>
            </div>
            <Badge variant="secondary">{t({ zh: `${filteredDocuments.length} 篇`, en: `${filteredDocuments.length} files` })}</Badge>
          </CardHeader>

          <CardContent className="space-y-4 p-4">
            <div className="flex flex-wrap gap-2 pb-1">
              {["全部", ...categories, courtCategory].map((category) => (
                <Button
                  key={category}
                  type="button"
                  variant={activeCategory === category ? "primary" : "secondary"}
                  aria-pressed={activeCategory === category}
                  size="sm"
                  className="shrink-0"
                  onClick={() => {
                    setActiveCategory(category);
                    const nextDocument = documents.find((document) => matchesCategory(document, category));

                    if (nextDocument) setActiveId(nextDocument.id);
                  }}
                >
                  {categoryLabel(category)}
                </Button>
              ))}
            </div>

            <div className="max-h-[58vh] space-y-5 overflow-y-auto pr-1 lg:max-h-[calc(100vh-16rem)]">
              {groupedDocuments.map((group) =>
                group.documents.length > 0 ? (
                  <div key={group.category} className="space-y-2">
                    <div className="flex items-center justify-between gap-3 px-1">
                      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--text-faint)]">
                        {categoryLabel(group.category)}
                      </p>
                      <span className="text-xs text-[var(--text-faint)]">
                        {group.documents.length}
                      </span>
                    </div>

                    <div className="space-y-2">
                      {group.documents.map((document) => {
                        const isActive = activeDocument?.id === document.id;
                        const isExpanded = isActive && document.sections.length > 0;

                        return (
                          <div key={document.id} className="space-y-2">
                            <button
                              type="button"
                              onClick={() => setActiveId(document.id)}
                              className={[
                                "w-full rounded-[var(--radius-sm)] border px-3 py-3 text-left transition",
                                isActive
                                  ? "border-[var(--primary)] bg-[var(--primary-soft)] shadow-[var(--shadow-sm)]"
                                  : "border-[var(--border)] bg-[var(--card-soft)] hover:bg-[var(--card-muted)]",
                              ].join(" ")}
                            >
                              <span className="flex items-center justify-between gap-3">
                                <span className="block text-sm font-semibold text-[var(--text)]">
                                  {documentTitle(document)}
                                </span>
                                <span
                                  className={[
                                    "text-xs text-[var(--text-soft)] transition-transform",
                                    isExpanded ? "rotate-180" : "",
                                  ].join(" ")}
                                >
                                  ▾
                                </span>
                              </span>
                              <span className="mt-1 flex flex-wrap items-center gap-2 text-xs text-[var(--text-soft)]">
                                <span>{categoryLabel(document.category)}</span>
                                <span>{t({ zh: `${document.imageCount} 张图片`, en: `${document.imageCount} images` })}</span>
                                {document.missingImageCount > 0 && (
                                  <Badge variant="warning">
                                    {t({ zh: `缺 ${document.missingImageCount}`, en: `${document.missingImageCount} missing` })}
                                  </Badge>
                                )}
                              </span>
                            </button>

                            <div
                              className={[
                                "grid overflow-hidden transition-[grid-template-rows,opacity] duration-300 ease-out",
                                isExpanded
                                  ? "grid-rows-[1fr] opacity-100"
                                  : "grid-rows-[0fr] opacity-0",
                              ].join(" ")}
                            >
                              <div className="min-h-0 space-y-1 pl-3">
                                {(language === "en" ? document.sectionsEn ?? document.sections : document.sections).map((section) => (
                                  <button
                                    key={`${document.id}-${section.id}`}
                                    type="button"
                                    onClick={() => scrollToDocumentSection(section.id)}
                                    className="flex w-full items-center gap-2 rounded-[var(--radius-sm)] px-3 py-2 text-left text-xs font-medium text-[var(--text-soft)] transition hover:bg-[var(--card-muted)] hover:text-[var(--text)]"
                                  >
                                    <span className="h-1.5 w-1.5 rounded-full bg-[var(--primary)]" />
                                    {section.title}
                                  </button>
                                ))}
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ) : null,
              )}
            </div>
          </CardContent>
        </Card>
      </aside>

      {activeDocument && (
        <article className="min-w-0 lg:sticky lg:top-6">
          <Card className="overflow-hidden bg-[var(--card)] lg:max-h-[calc(100vh-3rem)]">
            <div className="border-b border-[var(--border)] bg-[var(--card-soft)] px-5 py-5 sm:px-7 sm:py-6">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                <div className="min-w-0">
                  <div className="mb-3 flex flex-wrap items-center gap-2">
                    <Badge>{categoryLabel(activeDocument.category)}</Badge>
                    {activeDocument.missingImageCount > 0 && (
                      <Badge variant="warning">
                        {t({ zh: `图片缺失 ${activeDocument.missingImageCount}`, en: `${activeDocument.missingImageCount} missing images` })}
                      </Badge>
                    )}
                  </div>

                  <h1 className="text-2xl font-semibold tracking-tight text-[var(--text)] sm:text-3xl">
                    {documentTitle(activeDocument)}
                  </h1>
                </div>

                <div className="grid grid-cols-2 gap-2 sm:min-w-44">
                  <div className="rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--card)] p-3">
                    <p className="text-xs text-[var(--text-faint)]">{t({ zh: "图片", en: "Images" })}</p>
                    <p className="mt-1 text-xl font-semibold text-[var(--text)]">
                      {activeDocument.imageCount}
                    </p>
                  </div>
                  <div className="rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--card)] p-3">
                    <p className="text-xs text-[var(--text-faint)]">{t({ zh: "缺失", en: "Missing" })}</p>
                    <p className="mt-1 text-xl font-semibold text-[var(--text)]">
                      {activeDocument.missingImageCount}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <CardContent className="p-0">
              <div
                ref={contentScrollRef}
                className="p-5 sm:p-7 lg:max-h-[calc(100vh-15rem)] lg:overflow-y-auto"
              >
              <div className="prose prose-neutral max-w-none dark:prose-invert prose-headings:scroll-mt-24 prose-headings:text-[var(--text)] prose-h2:mt-10 prose-h2:border-b prose-h2:border-[var(--border)] prose-h2:pb-3 prose-h2:text-xl prose-h3:text-lg prose-h4:text-base prose-p:leading-8 prose-p:text-[var(--text-soft)] prose-strong:text-[var(--text)] prose-hr:border-[var(--border)] prose-li:text-[var(--text-soft)]">
                <ReactMarkdown
                  remarkPlugins={[remarkGfm]}
                  rehypePlugins={[rehypeRaw]}
                  components={{
                    blockquote: ({ children }) => (
                      <blockquote className="my-6 rounded-[var(--radius-sm)] border border-[var(--warning)] bg-[var(--warning-soft)] px-4 py-3 text-sm font-medium text-[var(--warning)]">
                        {children}
                      </blockquote>
                    ),
                    a: () => null,
                  }}
                >
                  {getCleanMarkdown(language === "en" ? activeDocument.markdownEn ?? activeDocument.markdown : activeDocument.markdown)}
                </ReactMarkdown>
              </div>
              </div>
            </CardContent>
          </Card>
        </article>
      )}
    </div>
  );
}
