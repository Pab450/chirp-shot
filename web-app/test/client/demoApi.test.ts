import { describe, expect, it } from "vitest";
import { createDemoApi } from "../../src/client/demoApi.js";

const NOW = new Date("2026-05-01T08:00:00.000Z");
const demo = () => createDemoApi("en", () => NOW);

describe("demo api", () => {
  it("signs in with any password and signs out", async () => {
    const api = demo();
    expect(await api.session()).toEqual({ signedIn: false });
    await api.login("anything at all");
    expect(await api.session()).toEqual({ signedIn: true });
    await api.logout();
    expect(await api.session()).toEqual({ signedIn: false });
  });

  it("refuses the admin endpoints before sign-in, like the real server", async () => {
    const api = demo();
    await expect(api.settings()).rejects.toMatchObject({ status: 401 });
    await expect(api.saveSettings(await signedIn().then((a) => a.settings()))).rejects.toMatchObject({ status: 401 });
    await expect(api.whatsapp()).rejects.toMatchObject({ status: 401 });
    await expect(api.groups()).rejects.toMatchObject({ status: 401 });
    await expect(api.sendTestMessage()).rejects.toMatchObject({ status: 401 });
  });

  it("keeps saved settings in memory and returns copies", async () => {
    const api = await signedIn();
    const settings = await api.settings();
    const saved = await api.saveSettings({ ...settings, cooldownMinutes: 25, messageLanguage: "fr" });
    expect(saved.cooldownMinutes).toBe(25);
    saved.cooldownMinutes = 99;
    expect((await api.settings()).cooldownMinutes).toBe(25);
    expect((await api.settings()).messageLanguage).toBe("fr");
  });

  it("shows a linked WhatsApp with groups, and a group already picked", async () => {
    const api = await signedIn();
    expect(await api.whatsapp()).toEqual({ state: "connected", qrImage: null });
    const groups = await api.groups();
    expect(groups.length).toBeGreaterThan(0);
    expect(groups.map((group) => group.id)).toContain((await api.settings()).whatsappGroupId);
  });

  it("shows the last sighting only to a signed-in visitor", async () => {
    const api = demo();
    const outside = await api.feederStatus();
    expect(outside.lastHeardAt).not.toBeNull();
    expect(new Date(outside.lastHeardAt ?? "").getTime()).toBeLessThan(NOW.getTime());
    expect(outside).not.toHaveProperty("lastSighting");
    await api.login("x");
    expect((await api.feederStatus()).lastSighting?.result.status).toBe("sent");
  });

  it("starts a 10-minute test mode and stops it", async () => {
    const api = demo();
    const { testModeUntil } = await api.startTestMode();
    expect(testModeUntil).toBe("2026-05-01T08:10:00.000Z");
    expect((await api.feederStatus()).testModeUntil).toBe(testModeUntil);
    await api.stopTestMode();
    expect((await api.feederStatus()).testModeUntil).toBeNull();
  });
});

describe("demo api in French", () => {
  it("speaks French: groups, caption and message language", async () => {
    const api = createDemoApi("fr", () => NOW);
    await api.login("x");
    expect((await api.groups()).map((group) => group.name)).toEqual(["Famille", "Oiseaux du jardin"]);
    expect(await api.settings()).toMatchObject({ messageLanguage: "fr", captionTemplate: "Nouveau visiteur à la mangeoire, {time}" });
  });
});

async function signedIn() {
  const api = demo();
  await api.login("demo");
  return api;
}
