import { mkdtemp } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { pino } from "pino";
import sharp from "sharp";
import type { BirdDetector } from "../../src/server/detection/birdDetector.js";
import type { Messenger, WhatsAppGroup, WhatsAppStatus } from "../../src/server/whatsapp/messenger.js";

export const silentLogger = pino({ level: "silent" });

export function temporaryDir(): Promise<string> {
  return mkdtemp(path.join(tmpdir(), "chirp-shot-test-"));
}

/** Deterministic test photo: a sharp checkerboard, or the same board blurred. */
export async function makeJpeg({ blurred = false, size = 64 } = {}): Promise<Buffer> {
  const pixels = Buffer.alloc(size * size * 3);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const value = (Math.floor(x / 4) + Math.floor(y / 4)) % 2 === 0 ? 255 : 0;
      pixels.fill(value, (y * size + x) * 3, (y * size + x) * 3 + 3);
    }
  }
  const image = sharp(pixels, { raw: { width: size, height: size, channels: 3 } });
  return (blurred ? image.blur(4) : image).jpeg({ quality: 95 }).toBuffer();
}

export class FakeMessenger implements Messenger {
  current: WhatsAppStatus = { state: "connected" };
  groups: WhatsAppGroup[] = [{ id: "123-456@g.us", name: "Garden birds" }];
  sentImages: { groupId: string; jpeg: Buffer; caption: string }[] = [];
  sentTexts: { groupId: string; text: string }[] = [];
  failNextSend = false;

  status(): WhatsAppStatus {
    return this.current;
  }
  listGroups(): Promise<WhatsAppGroup[]> {
    return Promise.resolve(this.groups);
  }
  sendImage(groupId: string, jpeg: Buffer, caption: string): Promise<void> {
    if (this.failNextSend) {
      this.failNextSend = false;
      return Promise.reject(new Error("network down"));
    }
    this.sentImages.push({ groupId, jpeg, caption });
    return Promise.resolve();
  }
  sendText(groupId: string, text: string): Promise<void> {
    this.sentTexts.push({ groupId, text });
    return Promise.resolve();
  }
}

/** Detector returning a fixed score. Change `birdScore` between calls to simulate a new scene. */
export function fixedDetector(birdScore: number): BirdDetector & { calls: number; birdScore: number } {
  const detector = {
    calls: 0,
    birdScore,
    detect() {
      detector.calls++;
      return Promise.resolve({ birdScore: detector.birdScore });
    },
  };
  return detector;
}
