# Câblage

Chaîne d'alimentation : panneau solaire → TP4056 → MT3608 → ESP32-CAM. La batterie se branche sur le TP4056.

## Branchements

| De | Broche | Vers | Broche |
| --- | --- | --- | --- |
| Panneau solaire | + | TP4056 | IN+ |
| Panneau solaire | - | TP4056 | IN- |
| Batterie 18650 | + | TP4056 | B+ |
| Batterie 18650 | - | TP4056 | B- |
| TP4056 | OUT+ | MT3608 | VIN+ |
| TP4056 | OUT- | MT3608 | VIN- |
| MT3608 | VOUT+ (5 V) | ESP32-CAM | 5V |
| MT3608 | VOUT- | ESP32-CAM | GND |
| AM312 | VCC | ESP32-CAM | 3.3V |
| AM312 | GND | ESP32-CAM | GND |
| AM312 | OUT | ESP32-CAM | GPIO13 |

## Avertissements

### Réglez d'abord le MT3608 sur 5 V

Un MT3608 neuf peut fournir beaucoup plus que 5 V. Cette tension détruit l'ESP32-CAM.

1. Reliez la sortie du TP4056 à l'entrée du MT3608. La batterie doit être en place.
2. Branchez un multimètre sur la sortie du MT3608.
3. Tournez la vis du potentiomètre du MT3608 jusqu'à lire 5,0 V sur le multimètre.
4. Débranchez le multimètre.
5. Reliez la sortie du MT3608 à l'ESP32-CAM.

Ne supprimez pas le MT3608. Avec la tension brute de la batterie (3,7 V), l'ESP32-CAM redémarre quand le Wi-Fi et la caméra fonctionnent ensemble. Un petit régulateur 3,3 V, comme le HT7333 (250 mA au maximum), ne suffit pas.

### GPIO13 est libre seulement sans carte SD

Seules les broches RTC (broches de l'horloge temps réel) peuvent sortir l'ESP32 de la veille profonde. Le détecteur de mouvement doit utiliser l'une d'elles. GPIO13 est une broche RTC. Elle est libre seulement quand le lecteur de carte SD n'est pas utilisé. Le projet n'utilise pas de carte SD. Les clones peuvent être différents : vérifiez le schéma de votre carte.

### Les fils Dupont sont trop fins pour les connecteurs Wago

Les connecteurs Wago 221 demandent des fils de 0,14 mm² ou plus. Les fils de liaison Dupont sont souvent plus fins. Pour les liaisons d'alimentation, utilisez des fils plus épais ou soudez-les.

### Gardez les fils courts

Les fils fournis avec les modules (15 à 30 cm) suffisent pour la mangeoire de 15 cm. N'ajoutez pas de rallonges. Les fils longs causent une chute de tension et prennent de la place dans le boîtier.

### Hiver : rechargez par USB-C

En hiver, le panneau solaire fournit peu d'énergie. Le MT3608 et l'ESP32-CAM consomment du courant même en veille profonde. La batterie peut se vider.

Gardez le port USB-C du TP4056 accessible depuis l'extérieur du boîtier. Rechargez la batterie avec un câble USB-C si nécessaire. Le [modèle 3D](../../3d-model/README.md) (en anglais) a un bouchon qui se verrouille en tournant pour ce port, sur le pignon droit.
