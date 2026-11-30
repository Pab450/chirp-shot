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

/** Repository path of a path relative to a repository folder. It cannot climb above the repository root. */
function repositoryPath(pathPart: string, folder: readonly string[]): string {
  const segments = [...folder];
  for (const segment of pathPart.split("/")) {
    if (segment === "..") segments.pop();
    else if (segment && segment !== ".") segments.push(segment);
  }
  return segments.join("/");
}

/** GitHub URL of a path relative to a repository folder. */
export function repositoryUrl(href: string, folder: readonly string[]): string {
  const [pathPart = "", anchor] = href.split("#", 2);
  return `${REPOSITORY_URL}/blob/main/${repositoryPath(pathPart, folder)}${anchor ? `#${anchor}` : ""}`;
}

const PUBLIC_FOLDER = "web-app/public/";

/**
 * Maps a picture found in a docs Markdown file to its URL. Pictures in the public folder of the
 * web app come from the site itself (GitHub shows the same file through the relative path);
 * any other repository picture comes from GitHub.
 */
export function resolveDocImage(src: string, folder: readonly string[], basePath: string): string {
  if (/^https:/i.test(src)) return src;
  const path = repositoryPath(src.split("#", 1)[0] ?? "", folder);
  if (path.startsWith(PUBLIC_FOLDER)) return `${basePath}${path.slice(PUBLIC_FOLDER.length)}`;
  return `${REPOSITORY_URL}/raw/main/${path}`;
}
