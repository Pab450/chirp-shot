import type { PartGroup } from "../explore/partCatalogue.js";
import type { SiteLanguage } from "./language.js";

type ExplorerText = {
  title: string;
  intro: string;
  viewerLabel: string;
  loading: string;
  failed: string;
  noWebgl: string;
  explode: string;
  open: string;
  close: string;
  cut: string;
  cutOff: string;
  partsTitle: string;
  groups: Record<PartGroup, string>;
  showAll: string;
  only: string;
  pick: string;
  about: string;
  build: string;
};

export const EXPLORER_TEXT: Record<SiteLanguage, ExplorerText> = {
  en: {
    title: "Explore the parts",
    intro: "Open the feeder, cut it in half, hide a part. Tap a part to read what it does.",
    viewerLabel: "3D model of the feeder, part by part",
    loading: "Loading the model…",
    failed: "The 3D model did not load.",
    noWebgl: "Your browser cannot show 3D.",
    explode: "Open the feeder",
    open: "Open",
    close: "Close",
    cut: "Cut through",
    cutOff: "Whole",
    partsTitle: "Parts",
    groups: { printed: "Printed parts", electronics: "Electronics", seal: "Seals", scene: "Around the feeder" },
    showAll: "Show all",
    only: "Show only this part",
    pick: "Tap a part in the model or in the list.",
    about: "About:",
    build: "How to assemble it",
  },
  fr: {
    title: "Explorer les pièces",
    intro: "Ouvrez la mangeoire, coupez-la en deux, cachez une pièce. Touchez une pièce pour lire son rôle.",
    viewerLabel: "Modèle 3D de la mangeoire, pièce par pièce",
    loading: "Chargement du modèle…",
    failed: "Le modèle 3D ne s'est pas chargé.",
    noWebgl: "Votre navigateur ne peut pas afficher la 3D.",
    explode: "Ouvrir la mangeoire",
    open: "Ouvrir",
    close: "Fermer",
    cut: "Couper",
    cutOff: "Entière",
    partsTitle: "Pièces",
    groups: { printed: "Pièces imprimées", electronics: "Électronique", seal: "Joints", scene: "Autour de la mangeoire" },
    showAll: "Tout afficher",
    only: "N'afficher que cette pièce",
    pick: "Touchez une pièce dans le modèle ou dans la liste.",
    about: "À propos de :",
    build: "Comment l'assembler",
  },
};
