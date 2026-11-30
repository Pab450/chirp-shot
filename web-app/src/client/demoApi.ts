import { GROUP_MESSAGES, type MessageLanguage } from "../shared/groupMessages.js";
import type { Api } from "./api.js";
import { ApiError, type FeederStatus, type Settings, type Sighting, type WhatsAppGroup } from "./apiTypes.js";

const TEST_MODE_MINUTES = 10;
const LAST_VISIT_MINUTES_AGO = 12;

const DEMO_GROUPS: Record<MessageLanguage, WhatsAppGroup[]> = {
  en: [
    { id: "demo-family@g.us", name: "Family" },
    { id: "demo-garden@g.us", name: "Garden birds" },
  ],
  fr: [
    { id: "demo-family@g.us", name: "Famille" },
    { id: "demo-garden@g.us", name: "Oiseaux du jardin" },
  ],
};

/**
 * A stand-in for the server, for the static demo on GitHub Pages.
 * Any password signs in. Nothing leaves the browser, and a reload resets everything.
 * The sample data speaks the visitor's language at the time the demo opens.
 */
export function createDemoApi(language: MessageLanguage, now: () => Date = () => new Date()): Api {
  const groups = DEMO_GROUPS[language];
  let signedIn = false;
  let testModeUntil: string | null = null;
  let settings: Settings = {
    whatsappGroupId: groups[0]?.id ?? "",
    cooldownMinutes: 10,
    detectionEnabled: true,
    minBirdScore: 0.5,
    messageLanguage: language,
    captionTemplate: GROUP_MESSAGES[language].defaultCaption,
    timeZone: "Europe/Paris",
  };

  // Answers like an admin-only route: 401 until sign-in.
  const asAdmin = <T,>(answer: () => T): Promise<T> =>
    signedIn ? Promise.resolve(answer()) : Promise.reject(new ApiError(401, "Sign in first."));

  const lastVisit = (): Sighting => ({
    receivedAt: new Date(now().getTime() - LAST_VISIT_MINUTES_AGO * 60_000).toISOString(),
    photoCount: 3,
    testMode: false,
    result: { status: "sent", birdScore: 0.91 },
  });

  return {
    session: () => Promise.resolve({ signedIn }),
    login: () => {
      signedIn = true;
      return Promise.resolve(undefined);
    },
    logout: () => {
      signedIn = false;
      return Promise.resolve(undefined);
    },
    settings: () => asAdmin(() => ({ ...settings })),
    saveSettings: (next) =>
      asAdmin(() => {
        settings = { ...next };
        return { ...settings };
      }),
    whatsapp: () => asAdmin(() => ({ state: "connected" as const, qrImage: null })),
    groups: () => asAdmin(() => groups.map((group) => ({ ...group }))),
    feederStatus: () => {
      const visit = lastVisit();
      const status: FeederStatus = { lastHeardAt: visit.receivedAt, testModeUntil };
      return Promise.resolve(signedIn ? { ...status, lastSighting: visit } : status);
    },
    startTestMode: () => {
      testModeUntil = new Date(now().getTime() + TEST_MODE_MINUTES * 60_000).toISOString();
      return Promise.resolve({ testModeUntil });
    },
    stopTestMode: () => {
      testModeUntil = null;
      return Promise.resolve(undefined);
    },
    sendTestMessage: () => asAdmin(() => undefined),
    lastPhotoUrl: () => `${import.meta.env.BASE_URL}images/sample-visit.jpg`,
  };
}
