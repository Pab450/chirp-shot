# Câblage

Cette page montre comment relier les pièces de la [liste du matériel](hardware.md).

## Schéma

```text
Panneau solaire 6 V     --> TP4056 (IN+ / IN-)
Batterie 18650          --> TP4056 (B+ / B-)
TP4056 (OUT+ / OUT-)    --> MT3608 (VIN+ / VIN-)
MT3608 (VOUT+ / VOUT-)  --> ESP32-CAM (5V / GND)    régler sur 5 V d'abord
AM312 (VCC / GND / OUT) --> ESP32-CAM (3.3V / GND / GPIO13)
```

Le courant circule de gauche à droite :

1. Le panneau solaire charge la batterie à travers le module de charge TP4056.
2. Le TP4056 protège la batterie contre la surcharge et la décharge profonde.
3. Le convertisseur élévateur MT3608 élève la tension de la batterie (environ 3,7 V) à 5 V.
4. L'ESP32-CAM reçoit 5 V sur sa broche 5V.
5. Le détecteur de mouvement AM312 reçoit 3,3 V de l'ESP32-CAM. Sa sortie réveille la carte.

## Tableau des broches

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

### Réglez le MT3608 sur 5 V avant de brancher l'ESP32-CAM

Un MT3608 neuf peut fournir beaucoup plus que 5 V. Cette tension peut détruire l'ESP32-CAM.

1. Reliez la sortie du TP4056 (avec la batterie) à l'entrée du MT3608.
2. Branchez un multimètre sur la sortie du MT3608.
3. Tournez la petite vis du potentiomètre du MT3608 jusqu'à lire 5,0 V sur le multimètre.
4. Débranchez le multimètre.
5. Reliez la sortie du MT3608 à l'ESP32-CAM.

### Pourquoi le convertisseur élévateur est nécessaire

L'ESP32-CAM n'est pas stable avec les 3,7 V bruts de la batterie. Elle redémarre quand la tension baisse (une « chute de tension », en anglais « brownout »). Les petits régulateurs 3,3 V, comme le HT7333, fournissent 250 mA au maximum. Ce n'est pas suffisant quand la radio Wi-Fi et la caméra fonctionnent en même temps. Le MT3608 fournit 5 V stables au régulateur intégré de l'ESP32-CAM.

### Utilisez des fils assez épais dans les connecteurs Wago

Les fils de liaison Dupont sont souvent trop fins pour les connecteurs à levier Wago. La série Wago 221 demande une section minimale de 0,14 mm². Pour les liaisons d'alimentation, utilisez des fils plus épais ou soudez les fils.

### Vérifiez que GPIO13 est libre sur votre carte

Le détecteur de mouvement doit être relié à une broche GPIO (entrée/sortie à usage général, de l'anglais « general-purpose input/output ») de type RTC (horloge temps réel, de l'anglais « real-time clock »). Seules les broches RTC peuvent sortir l'ESP32 de la veille profonde. GPIO13 est libre quand vous n'utilisez pas le lecteur de carte SD. Le projet n'utilise pas la carte SD. Vérifiez le schéma de la carte que vous avez reçue, car les clones peuvent être différents.

### Gardez les fils courts

Les fils fournis avec les modules (15 à 30 cm) suffisent pour une mangeoire d'environ 15 cm. N'ajoutez pas de rallonges. Les fils longs augmentent la chute de tension et prennent de la place dans le boîtier.

### Autonomie de la batterie et hiver

Le MT3608 consomme un petit courant en permanence. L'ESP32-CAM consomme aussi plus de courant en veille profonde que les cartes récentes. En hiver, le panneau solaire fournit peu d'énergie. La batterie peut se vider.

Gardez le port USB-C du TP4056 accessible depuis l'extérieur du boîtier. Vous pouvez alors recharger la batterie avec un câble USB-C si nécessaire. Le [modèle 3D](../../3d-model/README.md) (en anglais) a un trou avec un bouchon pour ce port.
