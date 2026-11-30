export type Settings = {
  whatsappGroupId: string;
  cooldownMinutes: number;
  detectionEnabled: boolean;
  minBirdScore: number;
  captionTemplate: string;
  timeZone: string;
};

export type WhatsAppState = "connecting" | "waiting-for-scan" | "connected" | "disconnected";
export type WhatsAppStatus = { state: WhatsAppState; qrImage: string | null };
export type WhatsAppGroup = { id: string; name: string };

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
  sendTestMessage: () => call<undefined>("/api/admin/whatsapp/test", { method: "POST" }),
};
