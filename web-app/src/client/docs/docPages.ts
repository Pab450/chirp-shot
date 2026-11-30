import { slugFromFileName } from "./docLinks.js";

export type DocPage = { slug: string; title: string; markdown: string };

// The docs live in ../docs so GitHub and the web app show the same text. Vite bundles them at build time.
const files = import.meta.glob<string>("../../../../docs/*.md", { query: "?raw", import: "default", eager: true });

export function titleOf(markdown: string): string {
  return /^#\s+(.+)$/m.exec(markdown)?.[1]?.trim() ?? "Untitled";
}

export function buildDocPages(sources: Record<string, string>): DocPage[] {
  return Object.entries(sources)
    .map(([filePath, markdown]) => ({ slug: slugFromFileName(filePath.split("/").pop() ?? ""), title: titleOf(markdown), markdown }))
    .sort((a, b) => a.slug.localeCompare(b.slug));
}

export const docPages: DocPage[] = buildDocPages(files);

/** Reading order follows the links in docs/README.md, so the docs index stays the single source. */
export function readingOrder(pages: readonly DocPage[]): DocPage[] {
  const index = pages.find((page) => page.slug === "");
  if (!index) return [...pages];
  const linked = [...index.markdown.matchAll(/\]\(([\w-]+)\.md\)/g)].map((match) => match[1]);
  return linked.flatMap((slug) => pages.filter((page) => page.slug === slug));
}
