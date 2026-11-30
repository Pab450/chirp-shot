import { REPOSITORY_URL } from "../project.js";

/** "wiring.md" → "wiring", "README.md" → "" (the docs index). */
export function slugFromFileName(fileName: string): string {
  const base = fileName.replace(/\.md$/i, "");
  return base.toLowerCase() === "readme" ? "" : base;
}

export type ResolvedLink = { kind: "internal"; to: string } | { kind: "external"; href: string };

/**
 * Maps a link found in a docs Markdown file to where it should go in the web app.
 * Links between docs pages stay in the app; links to other repo folders open on GitHub.
 */
export function resolveDocLink(href: string, folder: readonly string[] = ["docs"]): ResolvedLink {
  if (/^(https?:|mailto:)/i.test(href)) return { kind: "external", href };
  if (href.startsWith("#")) return { kind: "internal", to: href };

  const [pathPart = "", anchor] = href.split("#", 2);
  const hash = anchor ? `#${anchor}` : "";
  if (/^[\w-]+\.md$/i.test(pathPart)) {
    const slug = slugFromFileName(pathPart);
    return { kind: "internal", to: `/docs${slug ? `/${slug}` : ""}${hash}` };
  }

  // Anything else is a repository path relative to the docs folder, e.g. "../firmware/README.md".
  return { kind: "external", href: repositoryUrl(href, folder) };
}

/** GitHub URL of a path relative to a repository folder. It cannot climb above the repository root. */
export function repositoryUrl(href: string, folder: readonly string[]): string {
  const [pathPart = "", anchor] = href.split("#", 2);
  const segments = [...folder];
  for (const segment of pathPart.split("/")) {
    if (segment === "..") segments.pop();
    else if (segment && segment !== ".") segments.push(segment);
  }
  return `${REPOSITORY_URL}/blob/main/${segments.join("/")}${anchor ? `#${anchor}` : ""}`;
}
