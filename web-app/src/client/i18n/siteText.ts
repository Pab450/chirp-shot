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
  window: { label: string; caption: string; loading: string; failed: string; noWebgl: string };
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
};

export const SITE_TEXT: Record<SiteLanguage, SiteText> = {
  en: {
    title: "chirp-shot · a solar bird feeder that posts to WhatsApp",
    skip: "Skip to content",
    home: "chirp-shot home",
    nav: { label: "Main", guide: "Guide", build: "Build", settings: "Settings" },
    languageLabel: "Language",
    promise: "A solar bird feeder that photographs its visitors and posts them to your WhatsApp group.",
    priceLabel: "of parts, plus printing",
    doors: {
      label: "Start here",
      haveTitle: "I have a feeder",
      haveText: "Set it up in 8 easy steps",
      buildTitle: "I want to build one",
      buildText: "Parts, wiring, 3D files, firmware",
    },
    source: "Source on GitHub",
    variety: "Open source · Self-hosted · 3D printed in PETG",
    window: {
      label: "3D model of the chirp-shot feeder. Drag to turn it.",
      caption: "The printable feeder from the repository, with a visiting blue tit. Drag to turn it.",
      loading: "Loading the feeder…",
      failed: "The 3D model could not load. It is in the 3d-model folder of the repository.",
      noWebgl: "Your browser has no WebGL, so the 3D feeder cannot show here.",
    },
    arrival: {
      title: "This is what lands in your group",
      text: "One photo per visit, the sharpest of three, with the time. Only birds: the server checks every photo before it posts. At most one every ten minutes, so the group stays a pleasure.",
      sender: "Garden feeder",
      alt: "A blue tit on the perch, seen from the feeder's camera window",
      caption: "New visitor at the feeder, 10:42",
      note: "Rendered example of the camera's view. Real photos come from the 2 MP camera, in daylight.",
    },
    howTitle: "How it works",
    steps: [
      { title: "A bird lands", text: "A motion sensor wakes the ESP32-CAM from deep sleep. The feeder sleeps the rest of the time, on a solar-charged battery." },
      { title: "Three photos", text: "The camera skips its first greenish frames, takes three photos and sends them over Wi-Fi to your server." },
      { title: "Bird or not", text: "Your server keeps the sharpest photo and runs a small detection model on its own CPU. Cats and hands stay out." },
      { title: "Posted to the group", text: "The photo goes to your WhatsApp group with the time of the visit. At most one every ten minutes, so nobody mutes the group." },
    ],
    contentsTitle: "Contents",
    contentsCaption: "Approximate cost of the parts",
    contents: [
      ["ESP32-CAM camera board", "≈ 10 €"],
      ["AM312 motion sensor", "≈ 3 €"],
      ["6 V 2 W solar panel", "≈ 8 €"],
      ["TP4056 charger + MT3608 booster", "≈ 10 €"],
      ["18650 battery and holder", "≈ 11 €"],
      ["Lever connectors, silicone, silica gel", "≈ 10 €"],
      ["PETG print, at a fablab", "5–15 €"],
    ],
    weight: "Net weight ≈ 300 g · Prices from 2026, indicative only",
    partsLink: "Full parts list with links",
    repoTitle: "Everything is in one repository",
    folders: {
      firmware: "Arduino code for the ESP32-CAM: sleep, wake, shoot, upload.",
      "web-app": "This site and the server: photos in, detection, WhatsApp out.",
      "3d-model": "OpenSCAD sources, printable STL files and the Blender scene.",
      docs: "Parts, wiring, assembly, waterproofing, and the owner guide.",
    },
    packed: "Packed for the 2026 season. Sow it anywhere your Wi-Fi reaches.",
    licence: ["Free and open source under the ", "MIT licence", "."],
    selfHosted: "Self-hosted. Your photos stay on your server and in your group.",
  },
  fr: {
    title: "chirp-shot · la mangeoire solaire qui envoie ses visiteurs sur WhatsApp",
    skip: "Aller au contenu",
    home: "Accueil chirp-shot",
    nav: { label: "Principal", guide: "Guide", build: "Construire", settings: "Réglages" },
    languageLabel: "Langue",
    promise: "Une mangeoire solaire qui photographie ses visiteurs et les envoie dans votre groupe WhatsApp.",
    priceLabel: "de pièces, plus l'impression",
    doors: {
      label: "Par où commencer",
      haveTitle: "J'ai une mangeoire",
      haveText: "L'installer en 8 étapes simples",
      buildTitle: "Je veux en construire une",
      buildText: "Pièces, câblage, fichiers 3D, firmware (en anglais)",
    },
    source: "Le code sur GitHub",
    variety: "Open source · Auto-hébergée · Imprimée en 3D en PETG",
    window: {
      label: "Modèle 3D de la mangeoire chirp-shot. Faites-la tourner avec le doigt.",
      caption: "La mangeoire imprimable du projet, avec une mésange bleue en visite. Faites-la tourner avec le doigt.",
      loading: "Chargement de la mangeoire…",
      failed: "Le modèle 3D n'a pas pu se charger. Il se trouve dans le dossier 3d-model du projet.",
      noWebgl: "Votre navigateur n'a pas WebGL : la mangeoire en 3D ne peut pas s'afficher.",
    },
    arrival: {
      title: "Voici ce qui arrive dans votre groupe",
      text: "Une photo par visite, la plus nette des trois, avec l'heure. Seulement des oiseaux : le serveur vérifie chaque photo avant de l'envoyer. Au maximum une toutes les dix minutes, pour que le groupe reste un plaisir.",
      sender: "Mangeoire du jardin",
      alt: "Une mésange bleue sur le perchoir, vue depuis la fenêtre de l'appareil photo",
      caption: "Nouveau visiteur à la mangeoire, 10:42",
      note: "Exemple rendu en 3D de ce que voit l'appareil photo. Les vraies photos viennent de la caméra 2 MP, en plein jour.",
    },
    howTitle: "Comment ça marche",
    steps: [
      { title: "Un oiseau se pose", text: "Un détecteur de mouvement réveille l'ESP32-CAM. Le reste du temps, la mangeoire dort, sur une batterie chargée par le soleil." },
      { title: "Trois photos", text: "La caméra ignore ses premières images verdâtres, prend trois photos et les envoie en Wi-Fi à votre serveur." },
      { title: "Oiseau ou pas", text: "Votre serveur garde la photo la plus nette et la vérifie avec un petit modèle de détection. Les chats et les mains restent dehors." },
      { title: "Envoyé au groupe", text: "La photo part dans votre groupe WhatsApp avec l'heure de la visite. Au maximum une toutes les dix minutes, pour que personne ne coupe le son." },
    ],
    contentsTitle: "Contenu",
    contentsCaption: "Coût approximatif des pièces",
    contents: [
      ["Carte caméra ESP32-CAM", "≈ 10 €"],
      ["Détecteur de mouvement AM312", "≈ 3 €"],
      ["Panneau solaire 6 V 2 W", "≈ 8 €"],
      ["Chargeur TP4056 + booster MT3608", "≈ 10 €"],
      ["Batterie 18650 et support", "≈ 11 €"],
      ["Wago, silicone, gel de silice", "≈ 10 €"],
      ["Impression PETG, au fablab", "5–15 €"],
    ],
    weight: "Poids net ≈ 300 g · Prix 2026, à titre indicatif",
    partsLink: "Liste complète des pièces (en anglais)",
    repoTitle: "Tout est dans un seul dépôt",
    folders: {
      firmware: "Le code Arduino de l'ESP32-CAM : veille, réveil, photo, envoi.",
      "web-app": "Ce site et le serveur : photos reçues, détection, envoi WhatsApp.",
      "3d-model": "Sources OpenSCAD, fichiers STL à imprimer et scène Blender.",
      docs: "Pièces, câblage, montage, étanchéité, et le guide d'utilisation.",
    },
    packed: "Emballée pour la saison 2026. À semer partout où le Wi-Fi arrive.",
    licence: ["Libre et open source, sous ", "licence MIT", "."],
    selfHosted: "Auto-hébergée. Vos photos restent sur votre serveur et dans votre groupe.",
  },
};
