import { beforeEach, describe, expect, it } from "vitest";
import { SightingProcessor } from "../../src/server/photos/sightingProcessor.js";
import { defaultSettings } from "../../src/server/settings/settings.js";
import { SettingsStore } from "../../src/server/settings/settingsStore.js";
import { SightingJournal } from "../../src/server/photos/sightingJournal.js";
import { FakeMessenger, fixedDetector, makeJpeg, silentLogger, temporaryDir } from "./helpers.js";

const GROUP = "123-456@g.us";

describe("SightingProcessor", () => {
  let settings: SettingsStore;
  let messenger: FakeMessenger;
  let clock: Date;
  let photos: Buffer[];
  let journal: SightingJournal;

  beforeEach(async () => {
    const dir = await temporaryDir();
    settings = new SettingsStore(dir);
    journal = new SightingJournal(dir);
    await settings.save({ ...defaultSettings, whatsappGroupId: GROUP, cooldownMinutes: 10, minBirdScore: 0.6, timeZone: "UTC", captionTemplate: "Bird at {time}" });
    messenger = new FakeMessenger();
    clock = new Date("2026-04-01T09:00:00Z");
    photos = [await makeJpeg({ blurred: true }), await makeJpeg()];
  });

  const processorWith = (birdScore: number) =>
    new SightingProcessor({ detector: fixedDetector(birdScore), messenger, settings, journal, logger: silentLogger, now: () => clock });

  it("posts the sharpest photo with a caption", async () => {
    const result = await processorWith(0.9).enqueue(photos);
    expect(result).toEqual({ status: "sent", birdScore: 0.9 });
    expect(messenger.sentImages).toHaveLength(1);
    expect(messenger.sentImages[0]).toMatchObject({ groupId: GROUP, jpeg: photos[1], caption: "Bird at 09:00" });
  });

  it("skips photos without a bird", async () => {
    expect(await processorWith(0.59).enqueue(photos)).toEqual({ status: "skipped", reason: "no-bird" });
    expect(messenger.sentImages).toHaveLength(0);
  });

  it("posts without asking the detector when detection is off", async () => {
    await settings.save({ ...settings.get(), detectionEnabled: false });
    const detector = fixedDetector(0);
    const processor = new SightingProcessor({ detector, messenger, settings, journal, logger: silentLogger, now: () => clock });
    expect(await processor.enqueue(photos)).toEqual({ status: "sent", birdScore: null });
    expect(detector.calls).toBe(0);
  });

  it("respects the cooldown, then posts again", async () => {
    const processor = processorWith(0.9);
    await processor.enqueue(photos);
    clock = new Date("2026-04-01T09:09:59Z");
    expect(await processor.enqueue(photos)).toEqual({ status: "skipped", reason: "cooldown" });
    clock = new Date("2026-04-01T09:10:00Z");
    expect((await processor.enqueue(photos)).status).toBe("sent");
    expect(messenger.sentImages).toHaveLength(2);
  });

  it("does not start the cooldown when nothing was posted", async () => {
    const detector = fixedDetector(0.1);
    const processor = new SightingProcessor({ detector, messenger, settings, journal, logger: silentLogger, now: () => clock });
    await processor.enqueue(photos);
    detector.birdScore = 0.9;
    expect((await processor.enqueue(photos)).status).toBe("sent");
  });

  it("posts only once when two bursts arrive at the same time", async () => {
    const processor = processorWith(0.9);
    const results = await Promise.all([processor.enqueue(photos), processor.enqueue(photos), processor.enqueue(photos)]);
    expect(results.map((result) => result.status)).toEqual(["sent", "skipped", "skipped"]);
    expect(messenger.sentImages).toHaveLength(1);
  });

  it("skips when no group is chosen or WhatsApp is offline", async () => {
    messenger.current = { state: "waiting-for-scan", qr: "qr" };
    expect(await processorWith(0.9).enqueue(photos)).toEqual({ status: "skipped", reason: "whatsapp-offline" });
    await settings.save({ ...settings.get(), whatsappGroupId: "" });
    expect(await processorWith(0.9).enqueue(photos)).toEqual({ status: "skipped", reason: "no-group" });
  });

  it("reports a send failure and keeps working", async () => {
    const processor = processorWith(0.9);
    messenger.failNextSend = true;
    expect(await processor.enqueue(photos)).toEqual({ status: "failed", error: "network down" });
    // The failed post must not start the cooldown.
    expect((await processor.enqueue(photos)).status).toBe("sent");
  });

  it("reports a corrupt photo as a failure", async () => {
    expect(await processorWith(0.9).enqueue([Buffer.from([0xff, 0xd8, 0xff, 0x00, 0xff, 0xd9])])).toMatchObject({ status: "failed" });
  });

  describe("test mode", () => {
    it("posts every burst without bird check or cooldown, for 10 minutes", async () => {
      const detector = fixedDetector(0);
      const processor = new SightingProcessor({ detector, messenger, settings, journal, logger: silentLogger, now: () => clock });
      expect(processor.startTestMode()).toEqual(new Date("2026-04-01T09:10:00Z"));
      expect((await processor.enqueue(photos)).status).toBe("sent");
      expect((await processor.enqueue(photos)).status).toBe("sent");
      expect(detector.calls).toBe(0);
      expect(messenger.sentImages.map((image) => image.caption)).toEqual(["Test photo from the feeder, 09:00", "Test photo from the feeder, 09:00"]);
    });

    it("writes the test caption in the message language", async () => {
      await settings.save({ ...settings.get(), messageLanguage: "fr" });
      const processor = processorWith(0);
      processor.startTestMode();
      await processor.enqueue(photos);
      expect(messenger.sentImages[0]?.caption).toBe("Photo de test de la mangeoire, 09:00");
    });

    it("ends by itself and does not start the cooldown", async () => {
      const processor = processorWith(0.9);
      processor.startTestMode();
      await processor.enqueue(photos);
      clock = new Date("2026-04-01T09:10:00Z");
      expect(processor.testModeUntil()).toBeNull();
      expect(await processor.enqueue(photos)).toEqual({ status: "sent", birdScore: 0.9 });
    });

    it("can be stopped early", async () => {
      const processor = processorWith(0);
      processor.startTestMode();
      processor.stopTestMode();
      expect(processor.testModeUntil()).toBeNull();
      expect(await processor.enqueue(photos)).toEqual({ status: "skipped", reason: "no-bird" });
    });

    it("still needs a group and a linked WhatsApp", async () => {
      messenger.current = { state: "disconnected" };
      const processor = processorWith(0.9);
      processor.startTestMode();
      expect(await processor.enqueue(photos)).toEqual({ status: "skipped", reason: "whatsapp-offline" });
    });
  });

  describe("journal", () => {
    it("records every burst with its sharpest photo, even a skipped one", async () => {
      await processorWith(0.1).enqueue(photos);
      expect(journal.latest()).toEqual({ receivedAt: "2026-04-01T09:00:00.000Z", photoCount: 2, testMode: false, result: { status: "skipped", reason: "no-bird" } });
      expect(await journal.latestPhoto()).toEqual(photos[1]);
    });

    it("records a failure without a photo when the burst is corrupt", async () => {
      await processorWith(0.9).enqueue([Buffer.from("garbage")]);
      expect(journal.latest()?.result.status).toBe("failed");
      expect(await journal.latestPhoto()).toBeNull();
    });

    it("keeps the real result when the journal cannot be written", async () => {
      journal.record = () => Promise.reject(new Error("disk full"));
      expect((await processorWith(0.9).enqueue(photos)).status).toBe("sent");
    });
  });
});
