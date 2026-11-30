import type { SiteLanguage } from "../i18n/language.js";
import { slugFromFileName } from "./docLinks.js";

export type DocPage = { slug: string; title: string; markdown: string };

// The docs live in ../docs (English) and ../docs/fr (French), so GitHub and the web app show the same text.
// Vite bundles them at build time.
const englishFiles = import.meta.glob<string>("../../../../docs/*.md", { query: "?raw", import: "default", eager: true });
const frenchFiles = import.meta.glob<string>("../../../../docs/fr/*.md", { query: "?raw", import: "default", eager: true });

export function titleOf(markdown: string): string {
  return /^#\s+(.+)$/m.exec(markdown)?.[1]?.trim() ?? "Untitled";
}

export function buildDocPages(sources: Record<string, string>): DocPage[] {
  return Object.entries(sources)
    .map(([filePath, markdown]) => ({ slug: slugFromFileName(filePath.split("/").pop() ?? ""), title: titleOf(markdown), markdown }))
    .sort((a, b) => a.slug.localeCompare(b.slug));
}

export const docPages: DocPage[] = buildDocPages(englishFiles);
const frenchDocPages: DocPage[] = buildDocPages(frenchFiles);

/** The docs in the site language. A page not translated yet falls back to English. */
export function docPagesFor(language: SiteLanguage): DocPage[] {
  if (language === "en") return docPages;
  return docPages.map((page) => frenchDocPages.find((french) => french.slug === page.slug) ?? page);
}

/** Reading order follows the links in docs/README.md, so the docs index stays the single source. */
export function readingOrder(pages: readonly DocPage[]): DocPage[] {
  const index = pages.find((page) => page.slug === "");
  if (!index) return [...pages];
  const linked = [...index.markdown.matchAll(/\]\(([\w-]+)\.md\)/g)].map((match) => match[1]);
  return linked.flatMap((slug) => pages.filter((page) => page.slug === slug));
}
