export type Settings = {
  whatsappGroupId: string;
  cooldownMinutes: number;
  detectionEnabled: boolean;
  minBirdScore: number;
  messageLanguage: "fr" | "en";
  captionTemplate: string;
  timeZone: string;
};

export type WhatsAppState = "connecting" | "waiting-for-scan" | "connected" | "disconnected";
export type WhatsAppStatus = { state: WhatsAppState; qrImage: string | null };
export type WhatsAppGroup = { id: string; name: string };

export type SightingResult =
  | { status: "sent"; birdScore: number | null }
  | { status: "skipped"; reason: "cooldown" | "no-bird" | "no-group" | "whatsapp-offline" }
  | { status: "failed"; error: string };
export type Sighting = { receivedAt: string; photoCount: number; testMode: boolean; result: SightingResult };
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
