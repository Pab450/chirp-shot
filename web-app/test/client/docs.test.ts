import { describe, expect, it } from "vitest";
import { resolveDocImage, resolveDocLink, slugFromFileName } from "../../src/client/docs/docLinks.js";
import { buildDocPages, docPages, docPagesFor, readingOrder, titleOf } from "../../src/client/docs/docPages.js";

describe("resolveDocLink", () => {
  it.each([
    ["wiring.md", { kind: "internal", to: "/docs/wiring" }],
    ["wiring.md#pins", { kind: "internal", to: "/docs/wiring#pins" }],
    ["README.md", { kind: "internal", to: "/docs" }],
    ["#checklist", { kind: "internal", to: "#checklist" }],
    ["https://example.com/x", { kind: "external", href: "https://example.com/x" }],
    ["../firmware/README.md", { kind: "external", href: "https://github.com/Pab450/chirp-shot/blob/main/firmware/README.md" }],
    ["./img/board.png", { kind: "external", href: "https://github.com/Pab450/chirp-shot/blob/main/docs/img/board.png" }],
  ])("maps %s", (href, expected) => {
    expect(resolveDocLink(href)).toEqual(expected);
  });

  it("cannot climb above the repository root", () => {
    expect(resolveDocLink("../../../../etc/passwd")).toEqual({ kind: "external", href: "https://github.com/Pab450/chirp-shot/blob/main/etc/passwd" });
  });

  it("never turns a script URL into a link target inside the app", () => {
    expect(resolveDocLink("javascript:alert(1)")).toMatchObject({ kind: "external", href: expect.stringMatching(/^https:\/\/github\.com\//) as string });
  });
});

describe("resolveDocImage", () => {
  it.each([
    // The pictures live in the public folder of the web app: GitHub and the site show the same file.
    ["../web-app/public/images/assembly/step-01.jpg", ["docs"], "/images/assembly/step-01.jpg"],
    ["../../web-app/public/images/assembly/step-01.jpg", ["docs", "fr"], "/images/assembly/step-01.jpg"],
  ] as const)("serves %s from the site", (src, folder, expected) => {
    expect(resolveDocImage(src, folder, "/")).toBe(expected);
  });

  it("keeps the base path of the GitHub Pages demo", () => {
    expect(resolveDocImage("../web-app/public/images/assembly/step-01.jpg", ["docs"], "/chirp-shot/")).toBe("/chirp-shot/images/assembly/step-01.jpg");
  });

  it("serves any other repository picture from GitHub", () => {
    expect(resolveDocImage("images/home-page.png", ["docs"], "/")).toBe("https://github.com/Pab450/chirp-shot/raw/main/docs/images/home-page.png");
  });

  it("keeps absolute https pictures and refuses other schemes", () => {
    expect(resolveDocImage("https://example.com/a.png", ["docs"], "/")).toBe("https://example.com/a.png");
    expect(resolveDocImage("javascript:alert(1)", ["docs"], "/")).toMatch(/^https:\/\/github\.com\//);
  });

  it("cannot reach a file outside the public folder through the site", () => {
    expect(resolveDocImage("../web-app/public/../../.env", ["docs"], "/")).toBe("https://github.com/Pab450/chirp-shot/raw/main/.env");
  });
});

describe("doc pages", () => {
  it("slugs README as the index", () => {
    expect(slugFromFileName("README.md")).toBe("");
    expect(slugFromFileName("waterproofing.md")).toBe("waterproofing");
  });

  it("reads the H1 as title", () => {
    expect(titleOf("intro\n# Wiring\n## Pins")).toBe("Wiring");
    expect(titleOf("no heading")).toBe("Untitled");
  });

  it("bundles every page of the real docs folder", () => {
    expect(docPages.map((page) => page.slug)).toEqual(expect.arrayContaining(["", "hardware", "wiring", "assembly", "waterproofing"]));
    for (const page of docPages) expect(page.title).not.toBe("Untitled");
  });

  it("follows the reading order of the docs index", () => {
    const pages = buildDocPages({
      "/docs/README.md": "# Docs\n1. [B](b.md)\n2. [A](a.md)\n- [Ext](../x/README.md)",
      "/docs/a.md": "# A",
      "/docs/b.md": "# B",
    });
    expect(readingOrder(pages).map((page) => page.slug)).toEqual(["b", "a"]);
  });
});

describe("docs in French", () => {
  it("serves the same pages, in the same order, in both languages", () => {
    const slugs = (language: "fr" | "en") => readingOrder(docPagesFor(language)).map((page) => page.slug);
    expect(slugs("fr")).toEqual(slugs("en"));
    expect(docPagesFor("fr").map((page) => page.slug)).toEqual(docPages.map((page) => page.slug));
  });

  it("has a French version of every build page", () => {
    for (const page of docPagesFor("fr")) {
      const english = docPages.find((candidate) => candidate.slug === page.slug);
      expect(page.markdown, `docs/fr/${page.slug || "README"}.md`).not.toBe(english?.markdown);
    }
  });

  it("resolves repository links from the French folder", () => {
    expect(resolveDocLink("../../firmware/README.md", ["docs", "fr"])).toEqual({ kind: "external", href: "https://github.com/Pab450/chirp-shot/blob/main/firmware/README.md" });
    expect(resolveDocLink("wiring.md#pins", ["docs", "fr"])).toEqual({ kind: "internal", to: "/docs/wiring#pins" });
  });
});
