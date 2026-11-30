import { beforeEach, describe, expect, it } from "vitest";
import { SightingProcessor } from "../../src/server/photos/sightingProcessor.js";
import { defaultSettings } from "../../src/server/settings/settings.js";
import { SettingsStore } from "../../src/server/settings/settingsStore.js";
import { FakeMessenger, fixedDetector, makeJpeg, silentLogger, temporaryDir } from "./helpers.js";

const GROUP = "123-456@g.us";

describe("SightingProcessor", () => {
  let settings: SettingsStore;
  let messenger: FakeMessenger;
  let clock: Date;
  let photos: Buffer[];

  beforeEach(async () => {
    settings = new SettingsStore(await temporaryDir());
    await settings.save({ ...defaultSettings, whatsappGroupId: GROUP, cooldownMinutes: 10, minBirdScore: 0.6, timeZone: "UTC", captionTemplate: "Bird at {time}" });
    messenger = new FakeMessenger();
    clock = new Date("2026-04-01T09:00:00Z");
    photos = [await makeJpeg({ blurred: true }), await makeJpeg()];
  });

  const processorWith = (birdScore: number) =>
    new SightingProcessor({ detector: fixedDetector(birdScore), messenger, settings, logger: silentLogger, now: () => clock });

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
    const processor = new SightingProcessor({ detector, messenger, settings, logger: silentLogger, now: () => clock });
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
    const processor = new SightingProcessor({ detector, messenger, settings, logger: silentLogger, now: () => clock });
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
});
