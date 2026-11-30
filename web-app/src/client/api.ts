import { ApiError, type FeederStatus, type Settings, type WhatsAppGroup, type WhatsAppStatus } from "./apiTypes.js";
import { createDemoApi } from "./demoApi.js";
import { initialLanguage } from "./i18n/language.js";

export * from "./apiTypes.js";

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

const serverApi = {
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
  lastPhotoUrl: (receivedAt: string) => `/api/feeder/last-photo?at=${encodeURIComponent(receivedAt)}`,
};

export type Api = typeof serverApi;

/** The GitHub Pages build (`npm run build:demo`) has no server: it talks to an in-memory one. */
export const IS_DEMO = import.meta.env.MODE === "demo";

export const api: Api = IS_DEMO ? createDemoApi(initialLanguage()) : serverApi;
