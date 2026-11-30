# Matériel

Cette page liste les pièces nécessaires pour construire une mangeoire. Les pièces coûtent environ 50 €. L'impression coûte en plus : environ 5 à 15 € de filament dans un fablab (un atelier de fabrication partagé).

## Liste des pièces

| N° | Pièce | Rôle | Prix approx. | Remarques |
| --- | --- | --- | --- | --- |
| 1 | ESP32-CAM avec carte de programmation USB ESP32-CAM-MB | Caméra et microcontrôleur Wi-Fi | 10 € | [Amazon](https://www.amazon.fr/XTVTX-ESP32-CAM-Bluetooth-ESP32-CAM-MB-compatible/dp/B093GSCBWJ). La carte MB sert uniquement à la programmation. Elle ne va pas dans la mangeoire. |
| 2 | Détecteur de mouvement AM312 (lot de 2) | Réveille la carte quand un oiseau arrive | 3 € | [Amazon](https://www.amazon.fr/Oiyagai-Am312-Mini-Pyroelectric-Mouvement-Infrarouge/dp/B07FGG87JM). Détecteur infrarouge passif (PIR, de l'anglais « passive infrared »). |
| 3 | Panneau solaire, 6 V, 2 W (environ 115 × 115 mm) | Charge la batterie | 8 € | [Amazon](https://www.amazon.fr/Panneau-Silicium-monocristallin-solaires-lumi%C3%A8res/dp/B09HPWGGYN) |
| 4 | Modules de charge TP4056 USB-C avec protection (lot) | Charge et protège la batterie | 5 € | [Amazon](https://www.amazon.fr/modules-chargeur-batterie-fonction-protection/dp/B08DQXPNR1). Prenez la version avec protection. Elle a des pastilles à souder, pas de bornes à vis. |
| 5 | Convertisseur élévateur MT3608 (lot de 5) | Élève la tension de la batterie à 5 V | 5 € | [Amazon](https://www.amazon.fr/TECNOIOT-MT3608-Module-Booster-Arduino/dp/B07G4KWV6S). Réglez-le sur 5 V avant de l'utiliser. Consultez la page [câblage](wiring.md). |
| 6 | Batterie 18650 Samsung 25R, 2500 mAh | Stocke l'énergie pour la nuit et les jours nuageux | 6 € | [Amazon](https://www.amazon.fr/Accu-18650-25R-2500mAh-Samsung/dp/B0DTV4QN38) |
| 7 | Support 18650 avec fils | Tient la batterie | 5 € | Cherchez « GTIWUNG 18650 holder » sur Amazon. |
| 8 | Connecteurs à levier Wago 221-412 (lot de 10) | Relient les fils d'alimentation sans soudure | 5 € | [Amazon](https://www.amazon.fr/WAGO/dp/B0CMVJLSN1) |
| 9 | Mastic silicone et sachets de gel de silice | Étanchéité et contrôle de l'humidité | 5 € | N'importe quel magasin de bricolage. Consultez la page [étanchéité](waterproofing.md). |

**Total : environ 50 €**, plus l'impression.

Il vous faut aussi un multimètre pour régler le convertisseur élévateur. Un fablab en a généralement un. Il a aussi un fer à souder.

## À éviter

N'achetez pas de batterie 18650 sans marque qui annonce 9900 mAh. Cette capacité n'existe pas pour un élément 18650. Ces batteries sont toujours des contrefaçons. Leur capacité réelle est faible et elles peuvent être dangereuses. Achetez une marque connue, comme la Samsung 25R ci-dessus.

## Améliorations facultatives

Ces améliorations coûtent plus cher. La version de base fonctionne sans elles.

- **Seeed Studio XIAO ESP32S3 Sense** (environ 20 €, [Amazon](https://www.amazon.fr/Seeed-Studio-ESP32S3-Sense-pr%C3%A9-soud%C3%A9/dp/B0DRNW6KMG)). Cette carte remplace l'ESP32-CAM.
  - Elle a un chargeur de batterie intégré. Vous n'avez pas besoin du TP4056 ni du MT3608.
  - Elle consomme beaucoup moins de courant en veille profonde. La batterie dure plus longtemps.
  - Elle est livrée avec une antenne externe. La réception Wi-Fi est meilleure.
- **Caméra OV5640** (environ 3 à 4 € de plus). Elle a 5 mégapixels (Mpx). La caméra OV2640 standard a 2 Mpx. L'OV2640 est bonne en plein jour, mais plus faible par temps gris.
- **ESP32-CAM avec antenne externe**, par exemple [le lot QIQIAZI](https://www.amazon.fr/QIQIAZI-ESP32-CAM-MB-Bluetooth-antennes-Compatible/dp/B0DBHHK8Z4). Utilisez-la si le signal Wi-Fi est faible à travers votre fenêtre.

## Dimensions des composants

Utilisez ces valeurs pour concevoir ou vérifier le modèle 3D. Elles sont approximatives. Mesurez vos propres pièces avec un pied à coulisse à la réception, car les fournisseurs changent leurs cartes.

| Pièce | Dimensions |
| --- | --- |
| ESP32-CAM | 39,8 × 27 mm, environ 12 mm d'épaisseur avec la caméra |
| Panneau solaire | environ 115 × 115 × 2,8 mm |
| MT3608 | 37 × 16 × 5 mm |
| AM312 | carte 10 × 8 mm, diamètre du dôme environ 10 mm |
| Batterie 18650 | diamètre 18 mm × 67 mm ; avec support environ 77 × 21 × 19 mm |
| TP4056 | environ 26 × 17 × 4 mm |

La carte de programmation ESP32-CAM-MB n'est pas dans ce tableau, car elle ne va pas dans la mangeoire.
