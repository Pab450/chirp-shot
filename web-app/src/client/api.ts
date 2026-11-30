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

async function call<T>(path: string, init: RequestInit = {}): Promise<T> {
  const response = await fetch(path, {
    ...init,
    credentials: "same-origin",
    headers: init.body ? { "Content-Type": "application/json" } : undefined,
  });
  if (!response.ok) {
    const body = (await response.json().catch(() => ({}))) as { error?: string; issues?: { field: string; message: string }[] };
    throw new ApiError(response.status, body.error ?? `Request failed (${response.status})`, body.issues);
  }
  return (response.status === 204 ? undefined : await response.json()) as T;
}

export const api = {
  session: () => call<{ signedIn: boolean }>("/api/auth/session"),
  login: (password: string) => call<undefined>("/api/auth/login", { method: "POST", body: JSON.stringify({ password }) }),
  logout: () => call<undefined>("/api/auth/logout", { method: "POST" }),
  settings: () => call<Settings>("/api/admin/settings"),
  saveSettings: (settings: Settings) => call<Settings>("/api/admin/settings", { method: "PUT", body: JSON.stringify(settings) }),
  whatsapp: () => call<WhatsAppStatus>("/api/admin/whatsapp"),
  groups: () => call<WhatsAppGroup[]>("/api/admin/whatsapp/groups"),
  feederStatus: () => call<FeederStatus>("/api/feeder/status"),
  startTestMode: () => call<{ testModeUntil: string }>("/api/feeder/test-mode", { method: "POST" }),
  stopTestMode: () => call<undefined>("/api/feeder/test-mode", { method: "DELETE" }),
  sendTestMessage: () => call<undefined>("/api/admin/whatsapp/test", { method: "POST" }),
};
