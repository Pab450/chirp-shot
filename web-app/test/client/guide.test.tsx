// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { App } from "../../src/client/App.js";
import { LanguageProvider } from "../../src/client/i18n/language.js";
import { FeederPanel } from "../../src/client/components/FeederPanel.js";
import { SETTINGS_TEXT } from "../../src/client/i18n/settingsText.js";
import { GUIDE_FILES, GUIDE_LANGUAGES, guideMarkdown, preferredLanguage, resolveGuideLink, splitGuide } from "../../src/client/guide/guidePages.js";
import { GUIDE_TEXT, timeAgo } from "../../src/client/guide/guideText.js";

vi.mock("../../src/client/components/FeederWindow.js", () => ({ FeederWindow: () => <div /> }));

type Route_ = { status: number; body?: unknown };
let routes: Record<string, Route_>;
let calls: string[];

beforeEach(() => {
  localStorage.clear();
  calls = [];
  routes = { "GET /api/feeder/status": { status: 200, body: { lastHeardAt: null, testModeUntil: null } } };
  vi.stubGlobal("fetch", (url: string, init?: RequestInit) => {
    const key = `${init?.method ?? "GET"} ${url.split("?")[0] ?? url}`;
    calls.push(key);
    const entry = routes[key];
    if (!entry) return Promise.reject(new TypeError(`network error for ${key}`));
    return Promise.resolve(new Response(entry.status === 204 ? null : JSON.stringify(entry.body ?? {}), { status: entry.status }));
  });
  // jsdom has no layout: scrolling is a no-op.
  Element.prototype.scrollIntoView = vi.fn();
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

const renderAt = (path: string) =>
  render(
    <LanguageProvider>
      <MemoryRouter initialEntries={[path]}>
        <App />
      </MemoryRouter>
    </LanguageProvider>,
  );

describe("guide content", () => {
  it("has the same pages and the same number of steps in every language", () => {
    for (const page of ["setup", "everyday", "help"] as const) {
      const counts = GUIDE_LANGUAGES.map((language) => {
        const markdown = guideMarkdown(language, page);
        expect(markdown, `${language}/${page}`).toBeDefined();
        return splitGuide(markdown ?? "").steps.length;
      });
      expect(new Set(counts).size).toBe(1);
    }
  });

  it("puts the live test panel in exactly one setup step per language", () => {
    for (const language of GUIDE_LANGUAGES) {
      const steps = splitGuide(guideMarkdown(language, "setup") ?? "").steps;
      expect(steps).toHaveLength(8);
      expect(steps.filter((step) => step.hasTestPanel)).toHaveLength(1);
    }
  });

  it("splits a page into title, intro and steps", () => {
    const guide = splitGuide("# Title\n\nIntro text.\n\n## First step\n\nDo this.\n<!-- test-panel -->\n\n## Second step\n");
    expect(guide).toEqual({
      title: "Title",
      intro: "Intro text.",
      steps: [
        { id: "first-step", title: "First step", body: "Do this.", hasTestPanel: true },
        { id: "second-step", title: "Second step", body: "", hasTestPanel: false },
      ],
    });
  });

  it("keeps guide links in the guide and in the same language", () => {
    expect(resolveGuideLink("aide.md", "fr")).toEqual({ kind: "internal", to: "/guide/fr/aide" });
    expect(resolveGuideLink("installation.md#connectez-la-à-votre-wi-fi", "fr")).toEqual({ kind: "internal", to: "/guide/fr/installation#connectez-la-à-votre-wi-fi" });
    expect(resolveGuideLink("aide.md", "en")).toEqual({ kind: "external", href: "https://github.com/Pab450/chirp-shot/blob/main/docs/guide/en/aide.md" });
    expect(resolveGuideLink("../../hardware.md", "en")).toEqual({ kind: "external", href: "https://github.com/Pab450/chirp-shot/blob/main/docs/hardware.md" });
    expect(resolveGuideLink("https://example.com", "en")).toEqual({ kind: "external", href: "https://example.com" });
  });

  it("picks French for French browsers only", () => {
    expect(preferredLanguage(["fr-FR", "en"])).toBe("fr");
    expect(preferredLanguage(["de-DE", "en-GB"])).toBe("en");
    expect(preferredLanguage([])).toBe("en");
  });

  it("says how long ago, in plain words", () => {
    const now = new Date("2026-01-10T12:00:00Z");
    expect(timeAgo(GUIDE_TEXT.fr, new Date("2026-01-10T11:59:30Z"), now)).toBe("À l'instant");
    expect(timeAgo(GUIDE_TEXT.en, new Date("2026-01-10T11:55:00Z"), now)).toBe("5 min ago");
    expect(timeAgo(GUIDE_TEXT.en, new Date("2026-01-10T09:00:00Z"), now)).toBe("3 h ago");
    expect(timeAgo(GUIDE_TEXT.fr, new Date("2026-01-07T12:00:00Z"), now)).toBe("Il y a 3 jours");
  });
});

describe("guide page", () => {
  it("follows the language of a shared guide link", () => {
    renderAt("/guide/fr/installation");
    expect(screen.getByRole("link", { name: "Construire" })).toBeTruthy();
    expect(document.documentElement.lang).toBe("fr");
  });

  it("shows the setup steps with a rail, in the chosen language", () => {
    renderAt(`/guide/fr/${GUIDE_FILES.fr.setup}`);
    expect(screen.getByRole("heading", { level: 1, name: "Installer votre mangeoire" })).toBeTruthy();
    const rail = screen.getByRole("navigation", { name: "Étapes de l'installation" });
    expect(within(rail).getAllByRole("link").length).toBeGreaterThanOrEqual(8);
  });

  it("switches the guide and the whole site to the other language", () => {
    renderAt("/guide/fr/aide");
    fireEvent.click(screen.getByRole("button", { name: "English" }));
    expect(screen.getByRole("heading", { level: 1, name: "It does not work" })).toBeTruthy();
    expect(screen.getByRole("link", { name: "Build" })).toBeTruthy();
    expect(localStorage.getItem("chirp-shot.language")).toBe("en");
  });

  it("ticks a step, remembers it, and lets the reader undo it", () => {
    const { unmount } = renderAt("/guide/en/setup");
    fireEvent.click(screen.getAllByRole("button", { name: "Done, next step" })[0] as HTMLElement);
    expect(JSON.parse(localStorage.getItem("chirp-shot.guide.setup.done") ?? "[]")).toEqual([0]);
    unmount();
    renderAt("/guide/fr/installation");
    expect(screen.getAllByRole("button", { name: "Annuler" })).toHaveLength(1);
    fireEvent.click(screen.getByRole("button", { name: "Annuler" }));
    expect(localStorage.getItem("chirp-shot.guide.setup.done")).toBe("[]");
  });

  it("survives a damaged progress value", () => {
    localStorage.setItem("chirp-shot.guide.setup.done", "{not json");
    renderAt("/guide/en/setup");
    expect(screen.getAllByRole("button", { name: /^Done, (next step|finished)$/ })).toHaveLength(8);
  });

  it("starts the test from the guide, without signing in", async () => {
    routes["POST /api/feeder/test-mode"] = { status: 200, body: { testModeUntil: "2099-01-01T10:00:00.000Z" } };
    renderAt("/guide/en/setup");
    expect(await screen.findByText("Never")).toBeTruthy();
    routes["GET /api/feeder/status"] = { status: 200, body: { lastHeardAt: new Date().toISOString(), testModeUntil: "2099-01-01T10:00:00.000Z" } };
    fireEvent.click(screen.getByRole("button", { name: "Start the test" }));
    expect(await screen.findByRole("button", { name: "Stop the test" })).toBeTruthy();
    expect(screen.getByText("Just now")).toBeTruthy();
    expect(calls).toContain("POST /api/feeder/test-mode");
  });

  it("explains the rate limit on the test button", async () => {
    routes["POST /api/feeder/test-mode"] = { status: 429, body: {} };
    renderAt("/guide/fr/installation");
    fireEvent.click(await screen.findByRole("button", { name: "Lancer le test" }));
    expect((await screen.findByRole("alert")).textContent).toBe("Trop d'essais. Attendez une minute.");
  });

  it("renders the other guide pages as plain sections", () => {
    renderAt("/guide/en/help");
    expect(screen.getByRole("heading", { level: 1, name: "It does not work" })).toBeTruthy();
    expect(screen.queryByRole("button", { name: "Done, next step" })).toBeNull();
    expect(screen.getByRole("link", { name: "It does not work" }).getAttribute("aria-current")).toBe("page");
  });

  it.each([
    ["/guide/de/setup", "Nothing grew here"],
    ["/guide/en/nope", "Nothing grew here"],
    // The address is French, so the missing page is too.
    ["/guide/fr/setup", "Rien n'a poussé ici"],
  ])("shows not found for %s", (path, heading) => {
    localStorage.setItem("chirp-shot.language", "en");
    renderAt(path);
    expect(screen.getByRole("heading", { name: heading })).toBeTruthy();
  });
});

describe("feeder panel", () => {
  it.each([
    [{ status: "sent", birdScore: 0.82 }, "Posted (bird, 82 %)."],
    [{ status: "sent", birdScore: null }, "Posted."],
    [{ status: "skipped", reason: "no-bird" }, "Not posted: no bird."],
    [{ status: "failed", error: "boom" }, "Error: boom. See the server logs."],
  ] as const)("describes %o", (result, text) => {
    expect(SETTINGS_TEXT.en.feeder.result(result)).toBe(text);
  });

  it.each([
    [{ status: "sent", birdScore: 0.82 }, "Publiée (oiseau, 82 %)."],
    [{ status: "skipped", reason: "cooldown" }, "Pas publiée : délai entre deux publications."],
  ] as const)("describes %o in French", (result, text) => {
    expect(SETTINGS_TEXT.fr.feeder.result(result)).toBe(text);
  });

  it("shows the last photo and warns when the feeder is quiet", async () => {
    routes["GET /api/feeder/status"] = {
      status: 200,
      body: {
        lastHeardAt: "2026-01-01T08:00:00.000Z",
        testModeUntil: null,
        lastSighting: { receivedAt: "2026-01-01T08:00:00.000Z", photoCount: 3, testMode: false, result: { status: "skipped", reason: "cooldown" } },
      },
    };
    localStorage.setItem("chirp-shot.language", "en");
    render(
      <LanguageProvider>
        <MemoryRouter>
          <Routes>
            <Route path="*" element={<FeederPanel now={() => new Date("2026-01-05T08:00:00.000Z")} />} />
          </Routes>
        </MemoryRouter>
      </LanguageProvider>,
    );
    expect((await screen.findByAltText("Sharpest photo of the last visit")).getAttribute("src")).toContain("/api/feeder/last-photo");
    expect(screen.getByText(/cooldown/)).toBeTruthy();
    expect(screen.getByText(/No news for 3 days/)).toBeTruthy();
  });
});
