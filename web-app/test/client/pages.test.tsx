// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { App } from "../../src/client/App.js";
import { LanguageProvider } from "../../src/client/i18n/language.js";

// three.js needs WebGL, which jsdom does not have: the 3D viewer is replaced by a stub.
vi.mock("../../src/client/components/FeederWindow.js", () => ({ FeederWindow: () => <div data-testid="feeder-window" /> }));

type Route = { status: number; body?: unknown };
let routes: Record<string, Route | ((init?: RequestInit) => Route)>;
let calls: { url: string; init?: RequestInit }[];

beforeEach(() => {
  calls = [];
  routes = {};
  vi.stubGlobal("fetch", (url: string, init?: RequestInit) => {
    calls.push({ url, init });
    const key = `${init?.method ?? "GET"} ${url}`;
    const entry = routes[key];
    if (!entry) return Promise.reject(new TypeError(`network error for ${key}`));
    const { status, body } = typeof entry === "function" ? entry(init) : entry;
    return Promise.resolve(new Response(status === 204 ? null : JSON.stringify(body ?? {}), { status, headers: { "Content-Type": "application/json" } }));
  });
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

const settings = { whatsappGroupId: "", cooldownMinutes: 10, detectionEnabled: true, minBirdScore: 0.6, messageLanguage: "en", captionTemplate: "Bird at {time}", timeZone: "UTC" };

describe("home page", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it("speaks the browser's language, and remembers the visitor's choice", () => {
    vi.spyOn(navigator, "languages", "get").mockReturnValue(["fr-FR"]);
    renderAt("/");
    expect(screen.getByRole("link", { name: /J'ai une mangeoire/ })).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "English" }));
    expect(screen.getByRole("link", { name: /I have a feeder/ })).toBeTruthy();
    expect(screen.getByRole("button", { name: "English" }).getAttribute("aria-pressed")).toBe("true");
    cleanup();
    renderAt("/");
    expect(screen.getByRole("link", { name: /I have a feeder/ })).toBeTruthy();
  });

  it("opens every external link in a new tab, without giving it access to this page", () => {
    renderAt("/");
    const external = [...document.querySelectorAll<HTMLAnchorElement>("a[href^='http']")];
    expect(external.length).toBeGreaterThanOrEqual(6);
    for (const link of external) {
      expect(link.target, link.href).toBe("_blank");
      expect(link.rel, link.href).toContain("noopener");
    }
  });

  it("survives blocked storage", () => {
    vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
      throw new Error("blocked");
    });
    renderAt("/");
    expect(screen.getByRole("heading", { level: 1, name: /chirp.shot/ })).toBeTruthy();
  });

  it("shows the promise, the price and the two doors without signing in", () => {
    renderAt("/");
    expect(screen.getByRole("heading", { level: 1, name: /chirp.shot/ })).toBeTruthy();
    expect(screen.getByText(/sends its birds to your WhatsApp/)).toBeTruthy();
    expect(screen.getByRole("link", { name: /I have a feeder/ }).getAttribute("href")).toBe("/guide");
    expect(screen.getByRole("link", { name: /I want to build one/ }).getAttribute("href")).toBe("/docs");
    expect(screen.getByRole("link", { name: "Source on GitHub" }).getAttribute("href")).toBe("https://github.com/Pab450/chirp-shot");
    expect(screen.getByTestId("feeder-window")).toBeTruthy();
    expect(calls).toHaveLength(0);
  });
});

describe("docs pages", () => {
  it("renders the docs index and its pages in reading order", () => {
    renderAt("/docs");
    const index = screen.getByRole("navigation", { name: "Documentation" });
    const links = [...index.querySelectorAll("ol a")].map((link) => link.textContent);
    expect(links[0]).toBe("Hardware");
    expect(links).toContain("Wiring");
  });

  it("keeps links between docs inside the app and sends repo links to GitHub", () => {
    renderAt("/docs");
    const article = document.querySelector("article");
    const hrefs = [...(article?.querySelectorAll("a") ?? [])].map((link) => link.getAttribute("href"));
    expect(hrefs).toContain("/docs/wiring");
    expect(hrefs).toContain("https://github.com/Pab450/chirp-shot/blob/main/firmware/README.md");
  });

  it("shows one picture per assembly step, served by the site", () => {
    renderAt("/docs/assembly");
    const sources = screen.getAllByRole("img").map((image) => image.getAttribute("src"));
    expect(sources).toContain("/images/assembly/exploded.jpg");
    expect(sources).toContain("/images/assembly/step-08-house.jpg");
    expect(sources.every((src) => src?.startsWith("/images/assembly/"))).toBe(true);
    expect(screen.getByRole("img", { name: "The house goes on 8 mm forward, then slides back" })).toBeTruthy();
  });

  it("shows a not-found page for an unknown doc", () => {
    renderAt("/docs/../../etc/passwd");
    expect(screen.getByRole("heading", { name: "Nothing grew here" })).toBeTruthy();
  });
});

describe("settings page", () => {
  it("asks for the password when signed out", async () => {
    routes["GET /api/auth/session"] = { status: 200, body: { signedIn: false } };
    renderAt("/settings");
    expect(await screen.findByLabelText("Admin password")).toBeTruthy();
  });

  it("says when the password is wrong", async () => {
    routes["GET /api/auth/session"] = { status: 200, body: { signedIn: false } };
    routes["POST /api/auth/login"] = { status: 401, body: { error: "Wrong password" } };
    renderAt("/settings");
    fireEvent.change(await screen.findByLabelText("Admin password"), { target: { value: "nope" } });
    fireEvent.click(screen.getByRole("button", { name: "Sign in" }));
    expect((await screen.findByRole("alert")).textContent).toBe("Wrong password. Try again.");
  });

  it("explains the rate limit", async () => {
    routes["GET /api/auth/session"] = { status: 200, body: { signedIn: false } };
    routes["POST /api/auth/login"] = { status: 429, body: {} };
    renderAt("/settings");
    fireEvent.change(await screen.findByLabelText("Admin password"), { target: { value: "x" } });
    fireEvent.click(screen.getByRole("button", { name: "Sign in" }));
    expect((await screen.findByRole("alert")).textContent).toMatch(/Too many attempts/);
  });

  it("reports an unreachable server", async () => {
    renderAt("/settings");
    expect((await screen.findByRole("alert")).textContent).toMatch(/No answer/);
  });

  it("signs in, shows the QR code, and saves settings", async () => {
    let signedIn = false;
    routes["GET /api/auth/session"] = () => ({ status: 200, body: { signedIn } });
    routes["POST /api/auth/login"] = () => {
      signedIn = true;
      return { status: 204 };
    };
    routes["GET /api/admin/settings"] = { status: 200, body: settings };
    routes["GET /api/admin/whatsapp"] = { status: 200, body: { state: "waiting-for-scan", qrImage: "data:image/png;base64,AAAA" } };
    routes["GET /api/feeder/status"] = { status: 200, body: { lastHeardAt: null, testModeUntil: null, lastSighting: null } };
    routes["PUT /api/admin/settings"] = (init) => ({ status: 200, body: JSON.parse(init?.body as string) as unknown });

    renderAt("/settings");
    fireEvent.change(await screen.findByLabelText("Admin password"), { target: { value: "secret" } });
    fireEvent.click(screen.getByRole("button", { name: "Sign in" }));

    expect(await screen.findByAltText("QR code to link the feeder to WhatsApp")).toBeTruthy();
    fireEvent.change(screen.getByLabelText("Minutes between two posts"), { target: { value: "25" } });
    fireEvent.click(screen.getByRole("button", { name: "Save settings" }));

    expect(await screen.findByText("Settings saved.")).toBeTruthy();
    const saved = calls.find((call) => call.init?.method === "PUT");
    expect(JSON.parse(saved?.init?.body as string)).toMatchObject({ cooldownMinutes: 25 });
  });

  it("marks the fields the server rejects", async () => {
    routes["GET /api/auth/session"] = { status: 200, body: { signedIn: true } };
    routes["GET /api/admin/settings"] = { status: 200, body: settings };
    routes["GET /api/admin/whatsapp"] = { status: 200, body: { state: "connected", qrImage: null } };
    routes["GET /api/admin/whatsapp/groups"] = { status: 200, body: [{ id: "1-2@g.us", name: "Garden" }] };
    routes["PUT /api/admin/settings"] = { status: 400, body: { error: "Invalid settings", issues: [{ field: "timeZone", message: "must be an IANA time zone" }] } };

    renderAt("/settings");
    expect(await screen.findByRole("option", { name: "Garden" })).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Save settings" }));
    expect(await screen.findByText("Unknown time zone. Use a name like Europe/Paris.")).toBeTruthy();
    expect(screen.getByLabelText("Time zone").getAttribute("aria-invalid")).toBe("true");
  });

  it("switches an untouched caption with the message language, and keeps a custom one", async () => {
    routes["GET /api/auth/session"] = { status: 200, body: { signedIn: true } };
    routes["GET /api/admin/settings"] = { status: 200, body: { ...settings, captionTemplate: "New visitor at the feeder, {time}" } };
    routes["GET /api/admin/whatsapp"] = { status: 200, body: { state: "connected", qrImage: null } };
    routes["GET /api/admin/whatsapp/groups"] = { status: 200, body: [] };
    routes["GET /api/feeder/status"] = { status: 200, body: { lastHeardAt: null, testModeUntil: null } };
    renderAt("/settings");
    fireEvent.change(await screen.findByLabelText("Message language"), { target: { value: "fr" } });
    expect(screen.getByLabelText<HTMLInputElement>("Caption").value).toBe("Nouveau visiteur à la mangeoire, {time}");
    fireEvent.change(screen.getByLabelText("Caption"), { target: { value: "Coucou {time}" } });
    fireEvent.change(screen.getByLabelText("Message language"), { target: { value: "en" } });
    expect(screen.getByLabelText<HTMLInputElement>("Caption").value).toBe("Coucou {time}");
  });

  it("returns to the sign-in form when the session expires", async () => {
    routes["GET /api/auth/session"] = { status: 200, body: { signedIn: true } };
    routes["GET /api/admin/settings"] = { status: 401, body: { error: "Sign in required" } };
    routes["GET /api/admin/whatsapp"] = { status: 401, body: { error: "Sign in required" } };
    renderAt("/settings");
    await waitFor(() => {
      expect(screen.getByLabelText("Admin password")).toBeTruthy();
    });
  });
});

describe("French", () => {
  beforeEach(() => {
    localStorage.clear();
    vi.spyOn(navigator, "languages", "get").mockReturnValue(["fr-FR"]);
  });

  it("shows the assembly pictures in French, from the same files", () => {
    renderAt("/docs/assembly");
    expect(screen.getByRole("img", { name: "La maison se pose 8 mm en avant, puis recule" }).getAttribute("src")).toBe("/images/assembly/step-08-house.jpg");
  });

  it("shows the settings in French, server errors included", async () => {
    let signedIn = false;
    routes["GET /api/auth/session"] = () => ({ status: 200, body: { signedIn } });
    routes["POST /api/auth/login"] = () => {
      signedIn = true;
      return { status: 204 };
    };
    routes["GET /api/admin/settings"] = { status: 200, body: settings };
    routes["GET /api/admin/whatsapp"] = { status: 200, body: { state: "connected", qrImage: null } };
    routes["GET /api/admin/whatsapp/groups"] = { status: 200, body: [{ id: "1-2@g.us", name: "Jardin" }] };
    routes["GET /api/feeder/status"] = { status: 200, body: { lastHeardAt: null, testModeUntil: null, lastSighting: null } };
    routes["PUT /api/admin/settings"] = { status: 400, body: { error: "Invalid settings", issues: [{ field: "timeZone", message: "must be an IANA time zone" }] } };

    renderAt("/settings");
    expect(await screen.findByRole("heading", { name: "Réglages" })).toBeTruthy();
    fireEvent.change(await screen.findByLabelText("Mot de passe administrateur"), { target: { value: "secret" } });
    fireEvent.click(screen.getByRole("button", { name: "Se connecter" }));

    expect(await screen.findByText("Relié")).toBeTruthy();
    expect(screen.getByText("Mangeoire")).toBeTruthy();
    expect(screen.getByText("Lancer le test")).toBeTruthy();
    expect(screen.getByText("Détection des oiseaux")).toBeTruthy();
    expect(screen.getByLabelText("Minutes entre deux publications")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Enregistrer les réglages" }));
    expect(await screen.findByText("Fuseau horaire inconnu. Utilisez un nom comme Europe/Paris.")).toBeTruthy();
    expect(document.title).toBe("Réglages · chirp-shot");
  });

  it("shows the missing page in French", () => {
    renderAt("/nulle-part");
    expect(screen.getByRole("heading", { name: "Rien n'a poussé ici" })).toBeTruthy();
    expect(screen.getByRole("link", { name: "Retour à la mangeoire" })).toBeTruthy();
  });
});
