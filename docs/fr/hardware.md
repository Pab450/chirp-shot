# Matériel

Les pièces coûtent environ 55 €. L'impression utilise environ 590 g de PETG, soit environ 15 € de filament.

## Pièces

| N° | Pièce | Rôle | Prix | Où acheter |
| --- | --- | --- | --- | --- |
| 1 | ESP32-CAM avec carte de programmation ESP32-CAM-MB | Caméra et Wi-Fi | 10 € | [Amazon](https://www.amazon.fr/XTVTX-ESP32-CAM-Bluetooth-ESP32-CAM-MB-compatible/dp/B093GSCBWJ) |
| 2 | Détecteur de mouvement AM312 (lot de 2) | Réveille la carte quand un oiseau arrive | 3 € | [Amazon](https://www.amazon.fr/Oiyagai-Am312-Mini-Pyroelectric-Mouvement-Infrarouge/dp/B07FGG87JM) |
| 3 | Panneau solaire, 6 V, 2 W | Charge la batterie | 8 € | [Amazon](https://www.amazon.fr/Panneau-Silicium-monocristallin-solaires-lumi%C3%A8res/dp/B09HPWGGYN) |
| 4 | Module de charge TP4056 USB-C avec protection (lot) | Charge et protège la batterie | 5 € | [Amazon](https://www.amazon.fr/modules-chargeur-batterie-fonction-protection/dp/B08DQXPNR1) |
| 5 | Convertisseur élévateur MT3608 (lot de 5) | Élève la tension de la batterie à 5 V | 5 € | [Amazon](https://www.amazon.fr/TECNOIOT-MT3608-Module-Booster-Arduino/dp/B07G4KWV6S) |
| 6 | Batterie 18650 Samsung 25R, 2500 mAh | Stocke l'énergie pour la nuit et les jours nuageux | 6 € | [Amazon](https://www.amazon.fr/Accu-18650-25R-2500mAh-Samsung/dp/B0DTV4QN38) |
| 7 | Support 18650 avec fils | Tient la batterie | 5 € | Cherchez « GTIWUNG 18650 holder » sur Amazon |
| 8 | Connecteurs à levier Wago 221-412 (lot de 10) | Relient les fils d'alimentation sans soudure | 5 € | [Amazon](https://www.amazon.fr/WAGO/dp/B0CMVJLSN1) |
| 9 | Assortiment de joints toriques NBR métriques (avec 9 × 2, 17 × 2 et 26 × 2 mm) | Rendent étanches la fenêtre, le détecteur et le bouchon USB | 6 € | Magasin de bricolage ou Amazon |
| 10 | Cordon silicone ou mousse EPDM de 2 mm, 40 cm | Rend étanche le couvercle du boîtier | 2 € | Magasin de bricolage |
| 11 | Presse-étoupe PG7 (câble de 3 à 6,5 mm) | Fait entrer le câble solaire dans le boîtier, de façon étanche | 1 € | Magasin d'électricité |
| 12 | 8 vis M3 × 12 autotaraudeuses ou pour plastique, tête cylindrique | Couvercle (4) et toit (4) | 1 € | Magasin de bricolage |
| 13 | Connecteur 2 broches (JST-PH ou équivalent) | Permet de soulever la maison au-dessus du boîtier | 1 € | Magasin d'électronique |
| 14 | Sachets de gel de silice, 1 g | Absorbent l'humidité | 2 € | Magasin de bricolage |
| 15 | Une bouteille en plastique transparent | La fenêtre de la caméra, découpée en disque de 33 mm | gratuit | Votre bac de recyclage |
| | **Total** | | **environ 55 €** | |

Il vous faut aussi un multimètre, un fer à souder et un tournevis cruciforme. Un fablab (atelier partagé) a généralement les trois. Ni colle, ni scotch, ni mastic silicone : chaque pièce se clipse, glisse ou se verrouille en tournant.

Remarques :

- La carte ESP32-CAM-MB sert uniquement à la programmation. Elle ne va pas dans la mangeoire.
- Achetez le TP4056 avec protection. Il a des pastilles à souder, pas de bornes à vis.

## Attention : fausses batteries

N'achetez pas de batterie 18650 sans marque qui annonce 9900 mAh. Aucun élément 18650 n'a cette capacité. Ces batteries sont des contrefaçons. Leur capacité réelle est faible, et elles peuvent être dangereuses. Achetez une marque connue, comme la Samsung 25R.

## Améliorations facultatives

La version de base fonctionne sans ces améliorations.

| Amélioration | Prix | Avantage |
| --- | --- | --- |
| Seeed Studio XIAO ESP32S3 Sense ([Amazon](https://www.amazon.fr/Seeed-Studio-ESP32S3-Sense-pr%C3%A9-soud%C3%A9/dp/B0DRNW6KMG)) | environ 20 € | Remplace l'ESP32-CAM. Elle a un chargeur intégré : le TP4056 et le MT3608 sont inutiles. Elle consomme moins de courant en veille profonde. Son antenne externe améliore le Wi-Fi. |
| Caméra OV5640 | 3 à 4 € de plus | 5 mégapixels au lieu de 2 pour l'OV2640 standard. Meilleures photos par temps gris. |
| ESP32-CAM avec antenne externe, par exemple [le lot QIQIAZI](https://www.amazon.fr/QIQIAZI-ESP32-CAM-MB-Bluetooth-antennes-Compatible/dp/B0DBHHK8Z4) | n/a | Meilleur Wi-Fi à travers une fenêtre. |

## Dimensions

Le modèle 3D utilise ces valeurs. Les fournisseurs changent leurs cartes : mesurez les vôtres au pied à coulisse, puis changez la première section de [`params.scad`](../../3d-model/src/params.scad). Sources et plages : [modèle 3D, dimensions des composants](../../3d-model/README.md#component-sizes) (en anglais).

| Pièce | Dimensions dans le modèle | Plage trouvée dans le commerce |
| --- | --- | --- |
| ESP32-CAM | carte 27 × 40,5 × 1,6 mm, objectif à 10,9 mm du bout microSD, avant de l'objectif à 10,5 mm au-dessus de la carte | longueur 40,0 à 40,5 mm, objectif 7 à 12 mm au-dessus de la carte |
| AM312 | carte 10 × 8 mm, dôme de 10 mm de diamètre, 9 mm de haut | dôme de 10 à 12 mm |
| Support 18650 | 77 × 21 × 19 mm | 74,5 à 77,9 × 20,7 à 21,5 × 17,7 à 21,5 mm |
| TP4056 USB-C | carte 28 × 17,3 mm, prise USB-C 8,94 × 3,26 mm | 26, 28 ou 29 mm de long |
| MT3608 | carte 37 × 17 mm, 7 mm de haut avec son potentiomètre | 30 à 37 mm de long |
| Panneau solaire | 115 × 115 × 2,8 mm, 58 g | |
| Wago 221-412 | 18,6 × 13,1 × 8,3 mm | |
