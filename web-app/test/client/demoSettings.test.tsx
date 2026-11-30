// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { afterEach, describe, expect, it, vi } from "vitest";
import { App } from "../../src/client/App.js";
import { LanguageProvider } from "../../src/client/i18n/language.js";

// The GitHub Pages build: the in-memory demo api replaces the server.
vi.mock("../../src/client/api.js", async (importOriginal) => {
  const real = await importOriginal<typeof import("../../src/client/api.js")>();
  const { createDemoApi } = await import("../../src/client/demoApi.js");
  return { ...real, IS_DEMO: true, api: createDemoApi("en") };
});
vi.mock("../../src/client/components/FeederWindow.js", () => ({ FeederWindow: () => <div data-testid="feeder-window" /> }));

afterEach(() => {
  cleanup();
});

describe("settings page in the demo", () => {
  it("says it is a demo, signs in with any password, and shows a linked feeder", async () => {
    const fetchSpy = vi.fn();
    vi.stubGlobal("fetch", fetchSpy);
    render(
      <LanguageProvider>
        <MemoryRouter initialEntries={["/settings"]}>
          <App />
        </MemoryRouter>
      </LanguageProvider>,
    );

    expect((await screen.findByRole("note")).textContent).toMatch(/Demo.*any password/);
    fireEvent.change(await screen.findByLabelText("Admin password"), { target: { value: "whatever" } });
    fireEvent.click(screen.getByRole("button", { name: "Sign in" }));

    expect(await screen.findByText("Linked")).toBeTruthy();
    expect(await screen.findByRole("option", { name: "Family" })).toBeTruthy();
    expect((await screen.findByAltText("Sharpest photo of the last visit")).getAttribute("src")).toBe("/images/sample-visit.jpg");
    expect(screen.getByRole("note").textContent).toMatch(/nothing is saved/);

    fireEvent.click(screen.getByRole("button", { name: "Save settings" }));
    expect(await screen.findByText("Settings saved.")).toBeTruthy();
    expect(fetchSpy).not.toHaveBeenCalled();
    vi.unstubAllGlobals();
  });
});
