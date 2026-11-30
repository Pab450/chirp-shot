import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { SightingJournal } from "../../src/server/photos/sightingJournal.js";
import { temporaryDir } from "./helpers.js";

const sighting = { receivedAt: "2026-04-01T09:00:00.000Z", photoCount: 3, testMode: false, result: { status: "sent" as const, birdScore: 0.8 } };

describe("SightingJournal", () => {
  it("is empty on a fresh install", async () => {
    const journal = new SightingJournal(await temporaryDir());
    await journal.load();
    expect(journal.latest()).toBeNull();
    expect(await journal.latestPhoto()).toBeNull();
  });

  it("survives a restart", async () => {
    const dir = await temporaryDir();
    await new SightingJournal(dir).record(sighting, Buffer.from([1, 2, 3]));
    const reloaded = new SightingJournal(dir);
    await reloaded.load();
    expect(reloaded.latest()).toEqual(sighting);
    expect(await reloaded.latestPhoto()).toEqual(Buffer.from([1, 2, 3]));
  });

  it("keeps the previous photo when a burst has none", async () => {
    const dir = await temporaryDir();
    const journal = new SightingJournal(dir);
    await journal.record(sighting, Buffer.from([1]));
    await journal.record({ ...sighting, result: { status: "failed", error: "corrupt" } }, null);
    expect(await journal.latestPhoto()).toEqual(Buffer.from([1]));
    expect(JSON.parse(await readFile(path.join(dir, "last-sighting.json"), "utf8"))).toMatchObject({ result: { status: "failed" } });
  });

  it.each([
    ["not JSON", "{oops"],
    ["a wrong shape", JSON.stringify({ receivedAt: "yesterday" })],
  ])("starts empty on a damaged file (%s)", async (_name, content) => {
    const dir = await temporaryDir();
    await writeFile(path.join(dir, "last-sighting.json"), content);
    const journal = new SightingJournal(dir);
    await journal.load();
    expect(journal.latest()).toBeNull();
  });
});
