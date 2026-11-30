import type { SiteLanguage } from "../i18n/language.js";

export type PartGroup = "printed" | "electronics" | "seal" | "scene";

type PartText = { name: string; role: string };

export type CataloguePart = { id: string; group: PartGroup; text: Record<SiteLanguage, PartText> };

/**
 * Every object of the web model (web-app/public/models/chirp-shot.glb), by its node name.
 * The names come from 3d-model/blender/assembly_parts.scad; a test keeps both lists equal.
 * Assembly directions are not here: they travel in the model itself, as glTF extras.
 */
export const PART_CATALOGUE: readonly CataloguePart[] = [
  {
    id: "base",
    group: "printed",
    text: {
      en: { name: "Base", role: "Stone plinth. Carries the box, the house and the trough. Two ears at the back take 2 screws." },
      fr: { name: "Socle", role: "Soubassement en pierre. Porte le boîtier, la maison et l'auge. Deux pattes à l'arrière prennent 2 vis." },
    },
  },
  {
    id: "house",
    group: "printed",
    text: {
      en: { name: "House", role: "Falu-red shell over the box. Slides 8 mm back onto the base and locks." },
      fr: { name: "Maison", role: "Coque rouge de Falun sur le boîtier. Recule de 8 mm sur le socle et se bloque." },
    },
  },
  {
    id: "roof_front",
    group: "printed",
    text: {
      en: { name: "Front roof slope", role: "Short 45° slope over the window. Drip grooves underneath." },
      fr: { name: "Pan avant du toit", role: "Pente courte à 45° au-dessus de la fenêtre. Larmiers dessous." },
    },
  },
  {
    id: "roof_back",
    group: "printed",
    text: {
      en: { name: "Back roof slope", role: "40° south slope with the solar panel pocket and the two hanging holes." },
      fr: { name: "Pan arrière du toit", role: "Pente sud à 40° avec le logement du panneau et les deux trous de suspension." },
    },
  },
  {
    id: "panel_lock",
    group: "printed",
    text: {
      en: { name: "Panel lock bar", role: "Holds the lower edge of the solar panel. Clicks into five posts." },
      fr: { name: "Barre de verrouillage", role: "Tient le bord bas du panneau solaire. Se clipse dans cinq plots." },
    },
  },
  {
    id: "electronics_box",
    group: "printed",
    text: {
      en: { name: "Electronics box", role: "Sealed box. Every component has its own slide or clip inside." },
      fr: { name: "Boîtier électronique", role: "Boîtier étanche. Chaque composant a sa glissière ou son clip." },
    },
  },
  {
    id: "box_lid",
    group: "printed",
    text: {
      en: { name: "Box lid", role: "Gasket groove underneath. Its fingers hold the battery, the modules and the PIR cup." },
      fr: { name: "Couvercle", role: "Rainure de joint dessous. Ses doigts tiennent la batterie, les modules et la coupelle du PIR." },
    },
  },
  {
    id: "camera_cradle",
    group: "printed",
    text: {
      en: { name: "Camera support", role: "Holds the ESP32-CAM. Clips on two posts, clicks every 5° from -10° to +10°." },
      fr: { name: "Support de caméra", role: "Tient l'ESP32-CAM. Se clipse sur deux poteaux, clique tous les 5° de -10° à +10°." },
    },
  },
  {
    id: "pir_cup",
    group: "printed",
    text: {
      en: { name: "PIR cup", role: "Holds the motion sensor and presses its O-ring on the wall." },
      fr: { name: "Coupelle du PIR", role: "Tient le détecteur de mouvement et presse son joint sur la paroi." },
    },
  },
  {
    id: "window_ring",
    group: "printed",
    text: {
      en: { name: "Window ring", role: "Turn-and-lock ring. Holds the window disc on its O-ring and locks the house." },
      fr: { name: "Bague de fenêtre", role: "Bague qui se verrouille en tournant. Tient le disque sur son joint et bloque la maison." },
    },
  },
  {
    id: "usb_plug",
    group: "printed",
    text: {
      en: { name: "USB plug", role: "Turn-and-lock plug of the USB-C access, with an O-ring." },
      fr: { name: "Bouchon USB", role: "Bouchon de l'accès USB-C, qui se verrouille en tournant, avec un joint." },
    },
  },
  {
    id: "seed_tray",
    group: "printed",
    text: {
      en: { name: "Seed trough", role: "Right behind the perch, where the camera is sharp. Clicks off for cleaning." },
      fr: { name: "Auge à graines", role: "Juste derrière le perchoir, là où la caméra est nette. Se déclipse pour le nettoyage." },
    },
  },
  {
    id: "perch",
    group: "printed",
    text: {
      en: { name: "Perch", role: "12 mm bar, 20 cm from the lens. As long as the camera frame allows." },
      fr: { name: "Perchoir", role: "Barre de 12 mm, à 20 cm de l'objectif. Aussi longue que le cadre de la caméra le permet." },
    },
  },
  {
    id: "esp32cam",
    group: "electronics",
    text: {
      en: { name: "ESP32-CAM", role: "Camera and Wi-Fi. Upright behind the window, antenna up." },
      fr: { name: "ESP32-CAM", role: "Caméra et Wi-Fi. Debout derrière la fenêtre, antenne en haut." },
    },
  },
  {
    id: "am312",
    group: "electronics",
    text: {
      en: { name: "AM312 motion sensor", role: "Wakes the camera when a bird lands. Its dome looks out of the small round window." },
      fr: { name: "Détecteur AM312", role: "Réveille la caméra quand un oiseau se pose. Son dôme regarde par la petite fenêtre ronde." },
    },
  },
  {
    id: "battery",
    group: "electronics",
    text: {
      en: { name: "18650 battery", role: "In its holder, on the floor of the box: the heaviest part stays low." },
      fr: { name: "Batterie 18650", role: "Dans son support, au fond du boîtier : la pièce la plus lourde reste en bas." },
    },
  },
  {
    id: "tp4056",
    group: "electronics",
    text: {
      en: { name: "TP4056 charger", role: "Charges the battery from the sun or USB-C. Slides into card guides." },
      fr: { name: "Chargeur TP4056", role: "Charge la batterie par le soleil ou l'USB-C. Glisse dans des glissières." },
    },
  },
  {
    id: "mt3608",
    group: "electronics",
    text: {
      en: { name: "MT3608 booster", role: "Raises the battery voltage to 5 V for the camera. Slides into card guides." },
      fr: { name: "Élévateur MT3608", role: "Élève la tension de la batterie à 5 V pour la caméra. Glisse dans des glissières." },
    },
  },
  {
    id: "wagos",
    group: "electronics",
    text: {
      en: { name: "Wago connectors", role: "Join the power wires. In their holder, front left." },
      fr: { name: "Connecteurs Wago", role: "Relient les fils d'alimentation. Dans leur support, à l'avant gauche." },
    },
  },
  {
    id: "gland",
    group: "electronics",
    text: {
      en: { name: "Cable gland", role: "Lets the solar cable into the box from below, sealed." },
      fr: { name: "Presse-étoupe", role: "Fait entrer le câble solaire par-dessous, de façon étanche." },
    },
  },
  {
    id: "silica",
    group: "electronics",
    text: {
      en: { name: "Silica gel sachet", role: "Absorbs moisture. Slides into two rails under the lid." },
      fr: { name: "Sachet de silice", role: "Absorbe l'humidité. Glisse entre deux rails sous le couvercle." },
    },
  },
  {
    id: "solar_panel",
    group: "electronics",
    text: {
      en: { name: "Solar panel", role: "6 V, 2 W. Faces south on the back slope." },
      fr: { name: "Panneau solaire", role: "6 V, 2 W. Tourné vers le sud sur le pan arrière." },
    },
  },
  {
    id: "o_rings",
    group: "seal",
    text: {
      en: { name: "O-rings", role: "Seal the window, the motion sensor and the USB plug." },
      fr: { name: "Joints toriques", role: "Rendent étanches la fenêtre, le détecteur et le bouchon USB." },
    },
  },
  {
    id: "window_disc",
    group: "seal",
    text: {
      en: { name: "Window disc", role: "Cut from a clear plastic bottle. The camera looks through it." },
      fr: { name: "Disque de fenêtre", role: "Découpé dans une bouteille transparente. La caméra regarde à travers." },
    },
  },
  {
    id: "seeds",
    group: "scene",
    text: { en: { name: "Seeds", role: "Sunflower and millet." }, fr: { name: "Graines", role: "Tournesol et millet." } },
  },
  {
    id: "blue_tit",
    group: "scene",
    text: {
      en: { name: "Blue tit", role: "12 cm. A 15 cm bird still fits the camera frame." },
      fr: { name: "Mésange bleue", role: "12 cm. Un oiseau de 15 cm tient encore dans le cadre." },
    },
  },
];

/** A glTF extras "explode" direction (Blender axes: Z up, -Y front) to a three.js offset in metres. */
export function explodeOffset(direction: readonly number[], amount: number, distanceMm = 60): [number, number, number] {
  const [x = 0, y = 0, z = 0] = direction;
  const scale = (amount * distanceMm) / 1000;
  // glTF is Y up: Blender (x, y, z) becomes (x, z, -y).
  return [x * scale, z * scale, -y * scale];
}
