import { readdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { defaultSettings, settingsSchema } from "../../src/server/settings/settings.js";
import { SettingsStore } from "../../src/server/settings/settingsStore.js";
import { temporaryDir } from "./helpers.js";

describe("SettingsStore", () => {
  it("survives two saves at the same time, e.g. from two open tabs", async () => {
    const dir = await temporaryDir();
    const store = new SettingsStore(dir);
    const saves = [3, 7, 9].map((cooldownMinutes) => store.save({ ...defaultSettings, cooldownMinutes }));
    await expect(Promise.all(saves)).resolves.toHaveLength(3);
    const saved = settingsSchema.parse(JSON.parse(await readFile(path.join(dir, "settings.json"), "utf8")));
    expect([3, 7, 9]).toContain(saved.cooldownMinutes);
    expect(await readdir(dir)).toEqual(["settings.json"]);
  });

  it("starts with defaults when no file exists", async () => {
    const store = new SettingsStore(await temporaryDir());
    await store.load();
    expect(store.get()).toEqual(defaultSettings);
  });

  it("saves and reloads", async () => {
    const dir = await temporaryDir();
    const store = new SettingsStore(dir);
    await store.save({ ...defaultSettings, cooldownMinutes: 3, whatsappGroupId: "120363-1@g.us" });
    const reloaded = new SettingsStore(dir);
    await reloaded.load();
    expect(reloaded.get().cooldownMinutes).toBe(3);
    expect(reloaded.get().whatsappGroupId).toBe("120363-1@g.us");
  });

  it("fills settings added in a newer version with defaults", async () => {
    const dir = await temporaryDir();
    await writeFile(path.join(dir, "settings.json"), JSON.stringify({ cooldownMinutes: 1 }));
    const store = new SettingsStore(dir);
    await store.load();
    expect(store.get()).toEqual({ ...defaultSettings, cooldownMinutes: 1 });
  });

  it("refuses to start on a corrupt file instead of resetting it", async () => {
    const dir = await temporaryDir();
    await writeFile(path.join(dir, "settings.json"), JSON.stringify({ cooldownMinutes: -5 }));
    await expect(new SettingsStore(dir).load()).rejects.toThrow(/Invalid settings file/);
    await writeFile(path.join(dir, "settings.json"), "{ not json");
    await expect(new SettingsStore(dir).load()).rejects.toThrow();
  });

  it("does not write invalid settings", async () => {
    const dir = await temporaryDir();
    const store = new SettingsStore(dir);
    await expect(store.save({ ...defaultSettings, timeZone: "Mars/Olympus" })).rejects.toThrow();
    await expect(readFile(path.join(dir, "settings.json"))).rejects.toThrow(/ENOENT/);
    expect(store.get()).toEqual(defaultSettings);
  });
});

describe("settingsSchema", () => {
  it.each([
    ["a phone number instead of a group", { whatsappGroupId: "33612345678@s.whatsapp.net" }],
    ["an injected group id", { whatsappGroupId: "1@g.us\nfoo" }],
    ["a negative cooldown", { cooldownMinutes: -1 }],
    ["a fractional cooldown", { cooldownMinutes: 1.5 }],
    ["a score above 1", { minBirdScore: 1.2 }],
    ["an empty caption", { captionTemplate: "   " }],
    ["a huge caption", { captionTemplate: "x".repeat(201) }],
    ["an unknown time zone", { timeZone: "Nowhere" }],
    ["an unknown message language", { messageLanguage: "de" }],
  ])("rejects %s", (_name, override) => {
    expect(settingsSchema.safeParse({ ...defaultSettings, ...override }).success).toBe(false);
  });
});
