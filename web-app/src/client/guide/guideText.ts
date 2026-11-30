import type { GuideLanguage, GuidePageKey } from "./guidePages.js";

type GuideText = {
  tabs: Record<GuidePageKey, string>;
  pagesLabel: string;
  stepsLabel: string;
  stepOf: (step: number, total: number) => string;
  markDone: string;
  finish: string;
  done: string;
  undo: string;
  allDone: string;
  lastContact: string;
  never: string;
  justNow: string;
  minutesAgo: (minutes: number) => string;
  hoursAgo: (hours: number) => string;
  daysAgo: (days: number) => string;
  startTest: string;
  stopTest: string;
  testRunsUntil: (time: string) => string;
  testOff: string;
  serverUnreachable: string;
  tooManyTries: string;
  otherLanguage: string;
};

export const GUIDE_TEXT: Record<GuideLanguage, GuideText> = {
  fr: {
    tabs: { setup: "Installation", everyday: "Au quotidien", help: "Ça ne marche pas" },
    pagesLabel: "Pages du guide",
    stepsLabel: "Étapes de l'installation",
    stepOf: (step, total) => `Étape ${step} sur ${total}`,
    markDone: "C'est fait, étape suivante",
    finish: "C'est fait, j'ai terminé",
    done: "Fait",
    undo: "Annuler",
    allDone: "Bravo, votre mangeoire est installée.",
    lastContact: "Dernier contact avec la mangeoire",
    never: "Jamais",
    justNow: "À l'instant",
    minutesAgo: (minutes) => `Il y a ${minutes} min`,
    hoursAgo: (hours) => `Il y a ${hours} h`,
    daysAgo: (days) => `Il y a ${days} jour${days > 1 ? "s" : ""}`,
    startTest: "Lancer le test",
    stopTest: "Arrêter le test",
    testRunsUntil: (time) => `Test en cours jusqu'à ${time}. Passez la main devant le dôme blanc.`,
    testOff: "Le test est arrêté.",
    serverUnreachable: "Le site ne répond pas. Réessayez dans un moment.",
    tooManyTries: "Trop d'essais. Attendez une minute.",
    otherLanguage: "English",
  },
  en: {
    tabs: { setup: "Setup", everyday: "Every day", help: "It does not work" },
    pagesLabel: "Guide pages",
    stepsLabel: "Setup steps",
    stepOf: (step, total) => `Step ${step} of ${total}`,
    markDone: "Done, next step",
    finish: "Done, all finished",
    done: "Done",
    undo: "Undo",
    allDone: "Well done, your feeder is set up.",
    lastContact: "Last contact with the feeder",
    never: "Never",
    justNow: "Just now",
    minutesAgo: (minutes) => `${minutes} min ago`,
    hoursAgo: (hours) => `${hours} h ago`,
    daysAgo: (days) => `${days} day${days > 1 ? "s" : ""} ago`,
    startTest: "Start the test",
    stopTest: "Stop the test",
    testRunsUntil: (time) => `Test running until ${time}. Wave your hand in front of the white dome.`,
    testOff: "The test is off.",
    serverUnreachable: "The website does not answer. Try again in a moment.",
    tooManyTries: "Too many tries. Wait one minute.",
    otherLanguage: "Français",
  },
};

/** "Just now", "5 min ago", "3 h ago", "2 days ago". */
export function timeAgo(text: GuideText, then: Date, now: Date): string {
  const minutes = Math.floor((now.getTime() - then.getTime()) / 60_000);
  if (minutes < 1) return text.justNow;
  if (minutes < 60) return text.minutesAgo(minutes);
  if (minutes < 48 * 60) return text.hoursAgo(Math.floor(minutes / 60));
  return text.daysAgo(Math.floor(minutes / (24 * 60)));
}
