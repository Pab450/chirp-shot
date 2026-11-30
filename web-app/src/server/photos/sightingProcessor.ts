import type { Logger } from "pino";
import type { BirdDetector } from "../detection/birdDetector.js";
import type { SettingsStore } from "../settings/settingsStore.js";
import type { Messenger } from "../whatsapp/messenger.js";
import { buildCaption } from "./caption.js";
import { pickSharpest } from "./sharpness.js";

export type SightingResult =
  | { status: "sent"; birdScore: number | null }
  | { status: "skipped"; reason: "cooldown" | "no-bird" | "no-group" | "whatsapp-offline" }
  | { status: "failed"; error: string };

type Dependencies = {
  detector: BirdDetector;
  messenger: Messenger;
  settings: SettingsStore;
  logger: Logger;
  now?: () => Date;
};

/**
 * Turns a burst of photos into at most one WhatsApp post.
 * Bursts run one at a time, so two uploads arriving together cannot both pass the cooldown.
 */
export class SightingProcessor {
  private queue: Promise<unknown> = Promise.resolve();
  // shortcut: kept in memory, so a server restart allows one early post. Persist it if that ever matters.
  private lastSentAt: Date | undefined;
  private readonly now: () => Date;

  constructor(private readonly deps: Dependencies) {
    this.now = deps.now ?? (() => new Date());
  }

  enqueue(photos: readonly Buffer[]): Promise<SightingResult> {
    const result = this.queue.then(() => this.process(photos));
    this.queue = result.catch(() => undefined);
    return result;
  }

  private async process(photos: readonly Buffer[]): Promise<SightingResult> {
    const { detector, messenger, settings, logger } = this.deps;
    const config = settings.get();
    const visitedAt = this.now();

    if (!config.whatsappGroupId) return this.skip("no-group");
    if (messenger.status().state !== "connected") return this.skip("whatsapp-offline");
    if (this.lastSentAt && visitedAt.getTime() - this.lastSentAt.getTime() < config.cooldownMinutes * 60_000) {
      return this.skip("cooldown");
    }

    try {
      const best = await pickSharpest(photos);
      let birdScore: number | null = null;
      if (config.detectionEnabled) {
        birdScore = (await detector.detect(best)).birdScore;
        if (birdScore < config.minBirdScore) {
          logger.info({ birdScore }, "Sighting skipped: no bird detected");
          return { status: "skipped", reason: "no-bird" };
        }
      }
      await messenger.sendImage(config.whatsappGroupId, best, buildCaption(config.captionTemplate, visitedAt, config.timeZone));
      this.lastSentAt = visitedAt;
      logger.info({ birdScore }, "Sighting posted to WhatsApp");
      return { status: "sent", birdScore };
    } catch (error) {
      logger.error({ err: error }, "Sighting processing failed");
      return { status: "failed", error: error instanceof Error ? error.message : String(error) };
    }
  }

  private skip(reason: "cooldown" | "no-group" | "whatsapp-offline"): SightingResult {
    this.deps.logger.info({ reason }, "Sighting skipped");
    return { status: "skipped", reason };
  }
}
