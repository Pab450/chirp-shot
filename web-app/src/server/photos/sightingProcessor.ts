import type { Logger } from "pino";
import type { BirdDetector } from "../detection/birdDetector.js";
import type { SettingsStore } from "../settings/settingsStore.js";
import type { Messenger } from "../whatsapp/messenger.js";
import { GROUP_MESSAGES } from "../../shared/groupMessages.js";
import { buildCaption } from "./caption.js";
import { pickSharpest } from "./sharpness.js";
import type { SightingJournal, SightingResult } from "./sightingJournal.js";

export type { SightingResult } from "./sightingJournal.js";

export const TEST_MODE_MINUTES = 10;

type Dependencies = {
  detector: BirdDetector;
  messenger: Messenger;
  settings: SettingsStore;
  journal: SightingJournal;
  logger: Logger;
  now?: () => Date;
};

type SkipReason = Extract<SightingResult, { status: "skipped" }>["reason"];

/**
 * Turns a burst of photos into at most one WhatsApp post.
 * Bursts run one at a time, so two uploads arriving together cannot both pass the cooldown.
 * In test mode every burst is posted: no bird check, no cooldown.
 */
export class SightingProcessor {
  private queue: Promise<unknown> = Promise.resolve();
  // shortcut: kept in memory, so a server restart allows one early post. Persist it if that ever matters.
  private lastSentAt: Date | undefined;
  private testModeEndsAt: Date | undefined;
  private readonly now: () => Date;

  constructor(private readonly deps: Dependencies) {
    this.now = deps.now ?? (() => new Date());
  }

  startTestMode(): Date {
    this.testModeEndsAt = new Date(this.now().getTime() + TEST_MODE_MINUTES * 60_000);
    this.deps.logger.info({ until: this.testModeEndsAt }, "Test mode on");
    return this.testModeEndsAt;
  }

  stopTestMode(): void {
    this.testModeEndsAt = undefined;
  }

  /** End of the running test mode, or null when it is off. */
  testModeUntil(): Date | null {
    return this.testModeEndsAt && this.testModeEndsAt > this.now() ? this.testModeEndsAt : null;
  }

  enqueue(photos: readonly Buffer[]): Promise<SightingResult> {
    const result = this.queue.then(() => this.process(photos));
    this.queue = result.catch(() => undefined);
    return result;
  }

  private async process(photos: readonly Buffer[]): Promise<SightingResult> {
    const receivedAt = this.now();
    const testMode = this.testModeUntil() !== null;
    let best: Buffer | null = null;
    let result: SightingResult;
    try {
      best = await pickSharpest(photos);
      result = await this.decide(best, receivedAt, testMode);
    } catch (error) {
      this.deps.logger.error({ err: error }, "Sighting processing failed");
      result = { status: "failed", error: error instanceof Error ? error.message : String(error) };
    }
    // The journal is a convenience: failing to write it must not hide the real result.
    await this.deps.journal
      .record({ receivedAt: receivedAt.toISOString(), photoCount: photos.length, testMode, result }, best)
      .catch((error: unknown) => { this.deps.logger.error({ err: error }, "Could not record the last sighting"); });
    return result;
  }

  private async decide(best: Buffer, receivedAt: Date, testMode: boolean): Promise<SightingResult> {
    const { detector, messenger, settings, logger } = this.deps;
    const config = settings.get();

    if (!config.whatsappGroupId) return this.skip("no-group");
    if (messenger.status().state !== "connected") return this.skip("whatsapp-offline");
    if (!testMode && this.lastSentAt && receivedAt.getTime() - this.lastSentAt.getTime() < config.cooldownMinutes * 60_000) {
      return this.skip("cooldown");
    }

    let birdScore: number | null = null;
    if (config.detectionEnabled && !testMode) {
      birdScore = (await detector.detect(best)).birdScore;
      if (birdScore < config.minBirdScore) return this.skip("no-bird", birdScore);
    }

    const caption = testMode
      ? buildCaption(GROUP_MESSAGES[config.messageLanguage].testCaption, receivedAt, config.timeZone)
      : buildCaption(config.captionTemplate, receivedAt, config.timeZone);
    await messenger.sendImage(config.whatsappGroupId, best, caption);
    // Test photos do not start the cooldown: the first real bird after the test still gets posted.
    if (!testMode) this.lastSentAt = receivedAt;
    logger.info({ birdScore, testMode }, "Sighting posted to WhatsApp");
    return { status: "sent", birdScore };
  }

  private skip(reason: SkipReason, birdScore?: number): SightingResult {
    this.deps.logger.info({ reason, birdScore }, "Sighting skipped");
    return { status: "skipped", reason };
  }
}
