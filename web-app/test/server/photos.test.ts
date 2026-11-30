import { describe, expect, it } from "vitest";
import { bestBirdScore, createBirdDetector, loadOnceRetryingOnFailure } from "../../src/server/detection/birdDetector.js";
import { buildCaption } from "../../src/server/photos/caption.js";
import { looksLikeJpeg } from "../../src/server/photos/jpeg.js";
import { measureSharpness, pickSharpest } from "../../src/server/photos/sharpness.js";
import { makeJpeg } from "./helpers.js";

describe("looksLikeJpeg", () => {
  it("accepts a real JPEG", async () => {
    expect(looksLikeJpeg(await makeJpeg())).toBe(true);
  });

  it.each([
    ["empty", Buffer.alloc(0)],
    ["too short", Buffer.from([0xff, 0xd8])],
    ["PNG", Buffer.from("89504e470d0a1a0a0000000d49484452", "hex")],
    ["start marker only", Buffer.concat([Buffer.from([0xff, 0xd8, 0xff]), Buffer.alloc(200)])],
    ["text", Buffer.from("<script>alert(1)</script>")],
  ])("rejects %s", (_name, data) => {
    expect(looksLikeJpeg(data)).toBe(false);
  });
});

describe("sharpness", () => {
  it("scores a sharp photo above a blurred one", async () => {
    const [sharp, blurred] = await Promise.all([makeJpeg(), makeJpeg({ blurred: true })]);
    expect(await measureSharpness(sharp)).toBeGreaterThan(await measureSharpness(blurred));
  });

  it("picks the sharpest photo wherever it is in the burst", async () => {
    const sharp = await makeJpeg();
    const blurred = await makeJpeg({ blurred: true });
    expect(await pickSharpest([blurred, sharp, blurred])).toBe(sharp);
    expect(await pickSharpest([sharp, blurred])).toBe(sharp);
  });

  it("refuses an empty burst", async () => {
    await expect(pickSharpest([])).rejects.toThrow(/at least one/);
  });

  it("fails loud on bytes that are not an image", async () => {
    await expect(measureSharpness(Buffer.from("not an image"))).rejects.toThrow();
  });
});

describe("buildCaption", () => {
  const visit = new Date("2026-05-01T08:42:00Z");

  it("fills the local time in the visit's time zone", () => {
    expect(buildCaption("Blue tit, {time}", visit, "Europe/Paris")).toBe("Blue tit, 10:42");
    expect(buildCaption("{time} / {time}", visit, "UTC")).toBe("08:42 / 08:42");
  });

  it("leaves a template without placeholder untouched", () => {
    expect(buildCaption("Bird!", visit, "UTC")).toBe("Bird!");
  });
});

describe("bird detection", () => {
  it("keeps the best bird score and ignores other labels", () => {
    expect(bestBirdScore([{ label: "cat", score: 0.99 }, { label: "bird", score: 0.4 }, { label: "bird", score: 0.7 }])).toBe(0.7);
    expect(bestBirdScore([{ label: "person", score: 0.9 }])).toBe(0);
    expect(bestBirdScore([])).toBe(0);
  });

  it("wraps any object detector", async () => {
    const detector = createBirdDetector(() => Promise.resolve([{ label: "bird", score: 0.8 }]));
    expect(await detector.detect(Buffer.alloc(1))).toEqual({ birdScore: 0.8 });
  });

  it("propagates detector failures", async () => {
    const detector = createBirdDetector(() => Promise.reject(new Error("model missing")));
    await expect(detector.detect(Buffer.alloc(1))).rejects.toThrow("model missing");
  });
});

describe("loadOnceRetryingOnFailure", () => {
  it("loads once and shares the result", async () => {
    let loads = 0;
    const get = loadOnceRetryingOnFailure(() => Promise.resolve(++loads));
    expect(await Promise.all([get(), get(), get()])).toEqual([1, 1, 1]);
    expect(loads).toBe(1);
  });

  it("tries again after a failed load, e.g. no internet when the server starts", async () => {
    let loads = 0;
    const get = loadOnceRetryingOnFailure(() => (++loads === 1 ? Promise.reject(new Error("offline")) : Promise.resolve("model")));
    await expect(get()).rejects.toThrow("offline");
    expect(await get()).toBe("model");
    expect(await get()).toBe("model");
    expect(loads).toBe(2);
  });
});
