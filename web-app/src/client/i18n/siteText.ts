import type { SiteLanguage } from "./language.js";

type Step = { title: string; text: string };

type SiteText = {
  title: string;
  skip: string;
  home: string;
  nav: { label: string; guide: string; build: string; settings: string };
  languageLabel: string;
  promise: string;
  priceLabel: string;
  doors: { label: string; haveTitle: string; haveText: string; buildTitle: string; buildText: string };
  source: string;
  variety: string;
  window: { label: string; loading: string; failed: string; noWebgl: string; explore: string };
  arrival: { title: string; text: string; sender: string; alt: string; caption: string; note: string };
  howTitle: string;
  steps: [Step, Step, Step, Step];
  contentsTitle: string;
  contentsCaption: string;
  contents: [string, string][];
  weight: string;
  partsLink: string;
  repoTitle: string;
  folders: Record<"firmware" | "web-app" | "3d-model" | "docs", string>;
  packed: string;
  licence: [string, string, string];
  selfHosted: string;
  notFound: { title: string; text: string; back: string };
};

export const SITE_TEXT: Record<SiteLanguage, SiteText> = {
  en: {
    title: "chirp-shot · a solar bird feeder that posts to WhatsApp",
    skip: "Skip to content",
    home: "chirp-shot home",
    nav: { label: "Main", guide: "Guide", build: "Build", settings: "Settings" },
    languageLabel: "Language",
    promise: "The solar bird feeder that sends its birds to your WhatsApp.",
    priceLabel: "of parts + printing",
    doors: {
      label: "Start here",
      haveTitle: "I have a feeder",
      haveText: "Set it up in 8 steps",
      buildTitle: "I want to build one",
      buildText: "Parts, wiring, 3D files",
    },
    source: "Source on GitHub",
    variety: "Open source · Self-hosted · 3D printed",
    window: {
      label: "3D model of the feeder",
      loading: "Loading the feeder…",
      failed: "The 3D model did not load.",
      noWebgl: "This browser cannot show 3D.",
      explore: "Open it, part by part",
    },
    arrival: {
      title: "What you receive",
      text: "One photo per visit. Only birds. At most one every 10 minutes.",
      sender: "Garden feeder",
      alt: "A blue tit on the perch, seen from the feeder's camera window",
      caption: "New visitor at the feeder, 10:42",
      note: "3D render. Real photos come from the feeder camera.",
    },
    howTitle: "How it works",
    steps: [
      { title: "A bird lands", text: "The motion sensor wakes the camera." },
      { title: "Three photos", text: "The camera sends 3 photos over Wi-Fi." },
      { title: "Bird or not", text: "The server keeps the sharpest photo and checks for a bird." },
      { title: "Sent to the group", text: "The photo arrives in your WhatsApp group." },
    ],
    contentsTitle: "Contents",
    contentsCaption: "Approximate cost of the parts",
    contents: [
      ["ESP32-CAM camera board", "≈ 10 €"],
      ["AM312 motion sensor", "≈ 3 €"],
      ["6 V 2 W solar panel", "≈ 8 €"],
      ["TP4056 charger + MT3608 booster", "≈ 10 €"],
      ["18650 battery and holder", "≈ 11 €"],
      ["Lever connectors, O-rings, cable gland, screws, silica gel", "≈ 15 €"],
      ["PETG print (600 g), at a fablab", "≈ 15 €"],
    ],
    weight: "About 760 g · Approximate prices",
    partsLink: "Full parts list with links",
    repoTitle: "All in one repository",
    folders: {
      firmware: "Camera code.",
      "web-app": "Server and website.",
      "3d-model": "Files to print.",
      docs: "Build and owner guides.",
    },
    packed: "Packed for the 2026 season.",
    licence: ["Free and open source under the ", "MIT licence", "."],
    selfHosted: "Your photos stay with you.",
    notFound: { title: "Nothing grew here", text: "This page does not exist. It may have moved.", back: "Back to the feeder" },
  },
  fr: {
    title: "chirp-shot · la mangeoire solaire qui envoie ses visiteurs sur WhatsApp",
    skip: "Aller au contenu",
    home: "Accueil chirp-shot",
    nav: { label: "Principal", guide: "Guide", build: "Construire", settings: "Réglages" },
    languageLabel: "Langue",
    promise: "La mangeoire solaire qui envoie ses oiseaux sur votre WhatsApp.",
    priceLabel: "de pièces + impression",
    doors: {
      label: "Par où commencer",
      haveTitle: "J'ai une mangeoire",
      haveText: "L'installer en 8 étapes",
      buildTitle: "Je la fabrique",
      buildText: "Pièces, câblage, fichiers 3D",
    },
    source: "Le code sur GitHub",
    variety: "Open source · Auto-hébergée · Imprimée en 3D",
    window: {
      label: "Modèle 3D de la mangeoire",
      loading: "Chargement de la mangeoire…",
      failed: "Le modèle 3D n'a pas chargé.",
      noWebgl: "Ce navigateur n'affiche pas la 3D.",
      explore: "L'ouvrir, pièce par pièce",
    },
    arrival: {
      title: "Ce que vous recevez",
      text: "Une photo par visite. Seulement des oiseaux. Une toutes les 10 minutes au plus.",
      sender: "Mangeoire du jardin",
      alt: "Une mésange bleue sur le perchoir, vue depuis la fenêtre de l'appareil photo",
      caption: "Nouveau visiteur à la mangeoire, 10:42",
      note: "Rendu 3D. Les vraies photos viennent de la caméra.",
    },
    howTitle: "Comment ça marche",
    steps: [
      { title: "Un oiseau se pose", text: "Le détecteur réveille la caméra." },
      { title: "Trois photos", text: "La caméra envoie 3 photos en Wi-Fi." },
      { title: "Oiseau ou pas", text: "Le serveur garde la plus nette et vérifie que c'est un oiseau." },
      { title: "Envoyée au groupe", text: "La photo arrive dans votre groupe WhatsApp." },
    ],
    contentsTitle: "Contenu",
    contentsCaption: "Coût approximatif des pièces",
    contents: [
      ["Carte caméra ESP32-CAM", "≈ 10 €"],
      ["Détecteur de mouvement AM312", "≈ 3 €"],
      ["Panneau solaire 6 V 2 W", "≈ 8 €"],
      ["Chargeur TP4056 + booster MT3608", "≈ 10 €"],
      ["Batterie 18650 et support", "≈ 11 €"],
      ["Wago, joints toriques, presse-étoupe, vis, gel de silice", "≈ 15 €"],
      ["Impression PETG (600 g), au fablab", "≈ 15 €"],
    ],
    weight: "Environ 760 g · Prix approximatifs",
    partsLink: "Liste complète des pièces",
    repoTitle: "Tout est dans un dépôt",
    folders: {
      firmware: "Code de la caméra.",
      "web-app": "Serveur et site.",
      "3d-model": "Fichiers à imprimer.",
      docs: "Notices de montage et d'utilisation.",
    },
    packed: "Emballée pour la saison 2026.",
    licence: ["Libre et open source, sous ", "licence MIT", "."],
    selfHosted: "Vos photos restent chez vous.",
    notFound: { title: "Rien n'a poussé ici", text: "Cette page n'existe pas. Elle a peut-être changé d'adresse.", back: "Retour à la mangeoire" },
  },
};
