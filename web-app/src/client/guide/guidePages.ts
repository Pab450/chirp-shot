import { slug } from "github-slugger";
import { repositoryUrl, type ResolvedLink } from "../docs/docLinks.js";

export const GUIDE_LANGUAGES = ["fr", "en"] as const;
export type GuideLanguage = (typeof GUIDE_LANGUAGES)[number];
export type GuidePageKey = "setup" | "everyday" | "help";

/** File name (without .md) of each guide page, per language. The files live in docs/guide/<language>/. */
export const GUIDE_FILES: Record<GuideLanguage, Record<GuidePageKey, string>> = {
  fr: { setup: "installation", everyday: "quotidien", help: "aide" },
  en: { setup: "setup", everyday: "everyday", help: "help" },
};

export const TEST_PANEL_MARKER = "<!-- test-panel -->";

export type GuideStep = { id: string; title: string; body: string; hasTestPanel: boolean };
export type GuideDocument = { title: string; intro: string; steps: GuideStep[] };

const sources = import.meta.glob<string>("../../../../docs/guide/*/*.md", { query: "?raw", import: "default", eager: true });

export function guideMarkdown(language: GuideLanguage, page: GuidePageKey, files: Record<string, string> = sources): string | undefined {
  const suffix = `/guide/${language}/${GUIDE_FILES[language][page]}.md`;
  return Object.entries(files).find(([filePath]) => filePath.endsWith(suffix))?.[1];
}

export function pageKeyFromSlug(language: GuideLanguage, fileSlug: string): GuidePageKey | undefined {
  return (Object.keys(GUIDE_FILES[language]) as GuidePageKey[]).find((key) => GUIDE_FILES[language][key] === fileSlug);
}

/** Splits a guide page into its title, its intro, and one step per "##" section. */
export function splitGuide(markdown: string): GuideDocument {
  const [head = "", ...sections] = markdown.split(/^## /m);
  const title = /^#\s+(.+)$/m.exec(head)?.[1]?.trim() ?? "";
  const intro = head.replace(/^#\s+.+$/m, "").trim();
  const steps = sections.map((section) => {
    const newline = section.indexOf("\n");
    const stepTitle = (newline === -1 ? section : section.slice(0, newline)).trim();
    const body = newline === -1 ? "" : section.slice(newline + 1);
    return {
      id: slug(stepTitle),
      title: stepTitle,
      body: body.replace(TEST_PANEL_MARKER, "").trim(),
      hasTestPanel: body.includes(TEST_PANEL_MARKER),
    };
  });
  return { title, intro, steps };
}

/** Links between guide pages stay in the guide, in the same language. */
export function resolveGuideLink(href: string, language: GuideLanguage): ResolvedLink {
  const match = /^([\w-]+)\.md(#.*)?$/.exec(href);
  const page = match?.[1] ? pageKeyFromSlug(language, match[1]) : undefined;
  if (match?.[1] && page) return { kind: "internal", to: `/guide/${language}/${match[1]}${match[2] ?? ""}` };
  if (/^(https?:|mailto:)/i.test(href)) return { kind: "external", href };
  return { kind: "external", href: repositoryUrl(href, ["docs", "guide", language]) };
}

/** French for French-speaking browsers, English otherwise. */
export function preferredLanguage(browserLanguages: readonly string[]): GuideLanguage {
  return browserLanguages.some((language) => language.toLowerCase().startsWith("fr")) ? "fr" : "en";
}
