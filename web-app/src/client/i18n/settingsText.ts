import type { SightingResult, WhatsAppState } from "../apiTypes.js";
import type { Settings } from "../apiTypes.js";
import type { SiteLanguage } from "./language.js";

type SettingsText = {
  title: string;
  checking: string;
  unreachable: string;
  demoSignedOut: string;
  demoSignedIn: string;
  login: {
    intro: string;
    password: string;
    submit: string;
    submitting: string;
    tooMany: string;
    wrong: string;
    noAnswer: string;
  };
  loading: string;
  whatsapp: {
    legend: string;
    checking: string;
    states: Record<WhatsAppState, { label: string; next: string }>;
    qrAlt: string;
    group: string;
    noGroup: string;
    savedGroup: (id: string) => string;
    groupHint: string;
    sendTest: string;
    testSent: string;
    linkFirst: string;
  };
  detection: { legend: string; enabled: string; minScore: string; hint: string };
  posting: {
    legend: string;
    cooldown: string;
    language: string;
    caption: string;
    captionHint: [string, string];
    timeZone: string;
    timeZoneHint: (yours: string) => string;
  };
  save: string;
  saving: string;
  saved: string;
  signOut: string;
  invalid: string;
  genericError: string;
  fieldErrors: Record<keyof Settings, string>;
  feeder: {
    legend: string;
    photoAlt: string;
    lastPhotos: string;
    testMode: string;
    noPhoto: string;
    quiet: (days: number) => string;
    result: (result: SightingResult) => string;
  };
};

export const SETTINGS_TEXT: Record<SiteLanguage, SettingsText> = {
  en: {
    title: "Settings",
    checking: "Checking your session…",
    unreachable: "No answer from the server. Start it, then reload.",
    demoSignedOut: "Demo: any password works.",
    demoSignedIn: "Demo: nothing is saved. Reload to start again.",
    login: {
      intro: "Sign in to link WhatsApp and change the settings.",
      password: "Admin password",
      submit: "Sign in",
      submitting: "Signing in…",
      tooMany: "Too many attempts. Wait 15 minutes.",
      wrong: "Wrong password. Try again.",
      noAnswer: "No answer from the server. Try again.",
    },
    loading: "Loading settings…",
    whatsapp: {
      legend: "WhatsApp",
      checking: "Checking",
      states: {
        connecting: { label: "Connecting", next: "Wait a few seconds." },
        "waiting-for-scan": { label: "Not linked", next: "In WhatsApp: Settings → Linked devices → Link a device. Scan this code." },
        connected: { label: "Linked", next: "Pick the group." },
        disconnected: { label: "Disconnected", next: "The server reconnects by itself." },
      },
      qrAlt: "QR code to link the feeder to WhatsApp",
      group: "Group that receives the photos",
      noGroup: "No group selected",
      savedGroup: (id) => `Saved group (${id})`,
      groupHint: "The linked number must be in the group.",
      sendTest: "Send a test message",
      testSent: "Test message sent.",
      linkFirst: "Link WhatsApp and pick a group first.",
    },
    detection: {
      legend: "Bird detection",
      enabled: "Post only photos with a bird",
      minScore: "Minimum confidence:",
      hint: "Lower: more photos, more mistakes. Higher: fewer mistakes, missed birds.",
    },
    posting: {
      legend: "Posting",
      cooldown: "Minutes between two posts",
      language: "Message language",
      caption: "Caption",
      captionHint: ["{time}", " becomes the visit time, e.g. 10:42."],
      timeZone: "Time zone",
      timeZoneHint: (yours) => `E.g. Europe/Paris. Yours: ${yours}.`,
    },
    save: "Save settings",
    saving: "Saving…",
    saved: "Settings saved.",
    signOut: "Sign out",
    invalid: "Some values are wrong. See the marked fields.",
    genericError: "Something went wrong. Try again.",
    fieldErrors: {
      whatsappGroupId: "Pick a group from the list.",
      cooldownMinutes: "Type a whole number from 0 to 1440.",
      detectionEnabled: "Tick or untick the box.",
      minBirdScore: "Choose a value from 5 % to 100 %.",
      messageLanguage: "Choose French or English.",
      captionTemplate: "Type 1 to 200 characters.",
      timeZone: "Unknown time zone. Use a name like Europe/Paris.",
    },
    feeder: {
      legend: "Feeder",
      photoAlt: "Sharpest photo of the last visit",
      lastPhotos: "Last photos",
      testMode: " (test mode)",
      noPhoto: "No photo yet. Wave at the feeder to wake it.",
      quiet: (days) => `No news for ${days} days. Check the seeds, then the battery.`,
      result: (result) => {
        switch (result.status) {
          case "sent":
            return result.birdScore === null ? "Posted." : `Posted (bird, ${Math.round(result.birdScore * 100)} %).`;
          case "failed":
            return `Error: ${result.error}. See the server logs.`;
          case "skipped":
            return {
              cooldown: "Not posted: cooldown.",
              "no-bird": "Not posted: no bird.",
              "no-group": "Not posted: no group chosen.",
              "whatsapp-offline": "Not posted: WhatsApp not linked.",
            }[result.reason];
        }
      },
    },
  },
  fr: {
    title: "Réglages",
    checking: "Vérification de votre session…",
    unreachable: "Le serveur ne répond pas. Démarrez-le, puis rechargez la page.",
    demoSignedOut: "Démo : n'importe quel mot de passe marche.",
    demoSignedIn: "Démo : rien n'est enregistré. Rechargez la page pour recommencer.",
    login: {
      intro: "Connectez-vous pour relier WhatsApp et changer les réglages.",
      password: "Mot de passe administrateur",
      submit: "Se connecter",
      submitting: "Connexion…",
      tooMany: "Trop d'essais. Attendez 15 minutes.",
      wrong: "Mot de passe incorrect. Réessayez.",
      noAnswer: "Le serveur ne répond pas. Réessayez.",
    },
    loading: "Chargement des réglages…",
    whatsapp: {
      legend: "WhatsApp",
      checking: "Vérification",
      states: {
        connecting: { label: "Connexion", next: "Attendez quelques secondes." },
        "waiting-for-scan": {
          label: "Pas relié",
          next: "Dans WhatsApp : Réglages → Appareils connectés → Connecter un appareil. Scannez ce code.",
        },
        connected: { label: "Relié", next: "Choisissez le groupe." },
        disconnected: { label: "Déconnecté", next: "Le serveur se reconnecte tout seul." },
      },
      qrAlt: "QR code pour relier la mangeoire à WhatsApp",
      group: "Groupe qui reçoit les photos",
      noGroup: "Aucun groupe choisi",
      savedGroup: (id) => `Groupe enregistré (${id})`,
      groupHint: "Le numéro relié doit faire partie du groupe.",
      sendTest: "Envoyer un message de test",
      testSent: "Message de test envoyé.",
      linkFirst: "Reliez d'abord WhatsApp et choisissez un groupe.",
    },
    detection: {
      legend: "Détection des oiseaux",
      enabled: "Publier seulement les photos avec un oiseau",
      minScore: "Confiance minimale :",
      hint: "Plus bas : plus de photos, plus d'erreurs. Plus haut : moins d'erreurs, des oiseaux manqués.",
    },
    posting: {
      legend: "Publication",
      cooldown: "Minutes entre deux publications",
      language: "Langue des messages",
      caption: "Légende",
      captionHint: ["{time}", " devient l'heure de la visite, par ex. 10:42."],
      timeZone: "Fuseau horaire",
      timeZoneHint: (yours) => `Par ex. Europe/Paris. Le vôtre : ${yours}.`,
    },
    save: "Enregistrer les réglages",
    saving: "Enregistrement…",
    saved: "Réglages enregistrés.",
    signOut: "Se déconnecter",
    invalid: "Certaines valeurs sont fausses. Voyez les champs marqués.",
    genericError: "Un problème est survenu. Réessayez.",
    fieldErrors: {
      whatsappGroupId: "Choisissez un groupe dans la liste.",
      cooldownMinutes: "Tapez un nombre entier de 0 à 1440.",
      detectionEnabled: "Cochez ou décochez la case.",
      minBirdScore: "Choisissez une valeur de 5 % à 100 %.",
      messageLanguage: "Choisissez le français ou l'anglais.",
      captionTemplate: "Tapez de 1 à 200 caractères.",
      timeZone: "Fuseau horaire inconnu. Utilisez un nom comme Europe/Paris.",
    },
    feeder: {
      legend: "Mangeoire",
      photoAlt: "Photo la plus nette de la dernière visite",
      lastPhotos: "Dernières photos",
      testMode: " (mode test)",
      noPhoto: "Pas encore de photo. Passez la main devant la mangeoire pour la réveiller.",
      quiet: (days) => `Aucune nouvelle depuis ${days} jours. Vérifiez les graines, puis la batterie.`,
      result: (result) => {
        switch (result.status) {
          case "sent":
            return result.birdScore === null ? "Publiée." : `Publiée (oiseau, ${Math.round(result.birdScore * 100)} %).`;
          case "failed":
            return `Erreur : ${result.error}. Voyez les journaux du serveur.`;
          case "skipped":
            return {
              cooldown: "Pas publiée : délai entre deux publications.",
              "no-bird": "Pas publiée : pas d'oiseau.",
              "no-group": "Pas publiée : aucun groupe choisi.",
              "whatsapp-offline": "Pas publiée : WhatsApp n'est pas relié.",
            }[result.reason];
        }
      },
    },
  },
};
