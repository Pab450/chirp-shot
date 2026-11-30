// @vitest-environment jsdom
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { App } from "../../src/client/App.js";
import type { PartsViewerProps } from "../../src/client/components/PartsViewer.js";
import { explodeOffset, PART_CATALOGUE } from "../../src/client/explore/partCatalogue.js";
import { LanguageProvider } from "../../src/client/i18n/language.js";

// The 3D canvas needs WebGL: the test reads the props the page gives it instead.
let viewer: PartsViewerProps | undefined;
vi.mock("../../src/client/components/PartsViewer.js", () => ({
  default: (props: PartsViewerProps) => {
    viewer = props;
    return <div data-testid="parts-viewer" />;
  },
}));
vi.mock("../../src/client/components/FeederViewer.js", () => ({ default: () => <div />, FEEDER_MODEL_URL: "/models/chirp-shot.glb" }));

beforeEach(() => {
  localStorage.clear();
  viewer = undefined;
  vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue({} as RenderingContext);
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

const renderAt = (path: string) =>
  render(
    <LanguageProvider>
      <MemoryRouter initialEntries={[path]}>
        <App />
      </MemoryRouter>
    </LanguageProvider>,
  );

describe("part catalogue", () => {
  it("names every part of the web model, and nothing else", () => {
    const scad = readFileSync(resolve(process.cwd(), "../3d-model/blender/assembly_parts.scad"), "utf8");
    const listed = (name: string) => [...(new RegExp(`${name} = \\[([^\\]]*)\\]`).exec(scad)?.[1] ?? "").matchAll(/"([a-z_0-9]+)"/g)].map((match) => match[1]);
    const modelParts = [...listed("printed_parts"), ...listed("bought_parts"), "seeds", "blue_tit"];
    expect(modelParts.length).toBeGreaterThan(20);
    expect(PART_CATALOGUE.map((part) => part.id).sort()).toEqual(modelParts.sort());
  });

  it("has a name and a role in both languages", () => {
    for (const part of PART_CATALOGUE) for (const language of ["en", "fr"] as const) {
      expect(part.text[language].name, part.id).not.toBe("");
      expect(part.text[language].role, part.id).not.toBe("");
    }
  });

  it("turns Blender axes (Z up, -Y front) into glTF axes (Y up)", () => {
    expect(explodeOffset([0, 0, 1], 1)).toEqual([0, 0.06, -0]);
    expect(explodeOffset([0, -2, 0], 0.5)).toEqual([0, 0, 0.06]);
    expect(explodeOffset([1, 0, 0], 0)).toEqual([0, 0, -0]);
    expect(explodeOffset([], 1)).toEqual([0, 0, -0]);
  });
});

describe("explore page", () => {
  it("opens from the home page", () => {
    localStorage.setItem("chirp-shot.language", "en");
    renderAt("/");
    expect(screen.getByRole("link", { name: "Open it, part by part" }).getAttribute("href")).toBe("/explore");
  });

  it("hides a part, shows only one, and opens the feeder", async () => {
    localStorage.setItem("chirp-shot.language", "en");
    renderAt("/explore");
    expect(screen.getByRole("heading", { level: 1, name: "Explore the parts" })).toBeTruthy();
    await screen.findByTestId("parts-viewer");
    fireEvent.click(screen.getByRole("checkbox", { name: "House" }));
    expect(viewer?.hidden.has("house")).toBe(true);
    fireEvent.click(screen.getByRole("button", { name: "About: ESP32-CAM" }));
    expect(viewer?.selected).toBe("esp32cam");
    expect(screen.getByText("Camera and Wi-Fi. Upright behind the window, antenna up.")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Show only this part" }));
    expect(viewer?.hidden.size).toBe(PART_CATALOGUE.length - 1);
    expect(viewer?.hidden.has("esp32cam")).toBe(false);
    fireEvent.click(screen.getByRole("button", { name: "Show all" }));
    expect(viewer?.hidden.size).toBe(0);
    fireEvent.click(screen.getByRole("button", { name: "Open" }));
    expect(viewer?.explode).toBe(1);
    fireEvent.click(screen.getByRole("button", { name: "Cut through" }));
    expect(viewer?.cut).toBe(0.5);
  });

  it("speaks French", async () => {
    localStorage.setItem("chirp-shot.language", "fr");
    renderAt("/explore");
    expect(screen.getByRole("heading", { level: 1, name: "Explorer les pièces" })).toBeTruthy();
    await screen.findByTestId("parts-viewer");
    expect(screen.getByRole("checkbox", { name: "Boîtier électronique" })).toBeTruthy();
    expect(document.title).toBe("Explorer les pièces · chirp-shot");
  });
});
