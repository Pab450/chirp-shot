# Matériel

Les pièces coûtent environ 50 €. L'impression coûte 5 à 15 € de filament.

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
| 9 | Mastic silicone et sachets de gel de silice | Bloquent l'eau et l'humidité | 5 € | N'importe quel magasin de bricolage |
| | **Total** | | **environ 50 €** | |

Il vous faut aussi un multimètre et un fer à souder. Un fablab (atelier partagé) a généralement les deux.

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

Ces valeurs sont approximatives. Les fournisseurs changent leurs cartes. Mesurez vos pièces avec un pied à coulisse.

| Pièce | Dimensions |
| --- | --- |
| ESP32-CAM | 39,8 × 27 mm, environ 12 mm d'épaisseur avec la caméra |
| Panneau solaire | environ 115 × 115 × 2,8 mm |
| MT3608 | 37 × 16 × 5 mm |
| AM312 | carte 10 × 8 mm, diamètre du dôme environ 10 mm |
| Batterie 18650 | diamètre 18 mm × 67 mm ; avec support environ 77 × 21 × 19 mm |
| TP4056 | environ 26 × 17 × 4 mm |
