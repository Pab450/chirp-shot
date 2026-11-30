// The server owns these shapes: importing its types (erased at build time) keeps both sides in step.
import type { Sighting } from "../server/photos/sightingJournal.js";
import type { WhatsAppGroup, WhatsAppState } from "../server/whatsapp/messenger.js";

export type { Settings } from "../server/settings/settings.js";
export type { Sighting, SightingResult } from "../server/photos/sightingJournal.js";
export type { WhatsAppGroup, WhatsAppState };

/** GET /api/admin/whatsapp: the route turns the raw QR payload into an image. */
export type WhatsAppStatus = { state: WhatsAppState; qrImage: string | null };
/** GET /api/feeder/status. */
export type FeederStatus = { lastHeardAt: string | null; testModeUntil: string | null; lastSighting?: Sighting | null };

export class ApiError extends Error {
  constructor(
    readonly status: number,
    message: string,
    readonly issues: { field: string; message: string }[] = [],
  ) {
    super(message);
  }
}
