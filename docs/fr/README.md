# Documentation

Comment construire une mangeoire chirp-shot.

## Comment ça marche

```text
  Capteur PIR ──réveille──▶ ESP32-CAM ──3 JPEG, HTTPS──▶ web-app (Node) ──photo + légende──▶ groupe WhatsApp
  (mouvement)               veille profonde,              photo la plus nette,
                            solaire + 18650               détection d'oiseau, délai
```

1. Un capteur de mouvement réveille la carte caméra.
2. La carte prend 3 photos et les envoie par Wi-Fi.
3. Le serveur garde la photo la plus nette. Il la jette si elle ne montre pas d'oiseau.
4. Le serveur publie la photo sur WhatsApp, au maximum une fois toutes les 10 minutes.

Le serveur héberge aussi le site. Seule la page des réglages demande un mot de passe.

## Étapes de fabrication

Lisez les pages dans cet ordre :

1. [Matériel](hardware.md) : pièces, prix et dimensions.
2. [Câblage](wiring.md) : branchements et avertissements de sécurité.
3. [Étanchéité](waterproofing.md) : règles pour garder l'électronique au sec.
4. [Assemblage](assembly.md) : imprimer, souder, flasher, configurer et installer.

> **Attention :** réglez le survolteur MT3608 sur 5 V avec un multimètre avant de brancher la carte caméra.

## Vie privée et sécurité

- Tout est auto-hébergé. Aucun cloud tiers ne reçoit les photos.
- Le dépôt ne contient aucun secret. Git ignore `web-app/.env` et `firmware/include/config.h`. Seuls les fichiers `*.example` sont publiés.
- L'accès à WhatsApp passe par [Baileys](https://github.com/WhiskeySockets/Baileys), un client WhatsApp Web non officiel. Utilisez un compte à vous. Lisez les [limites connues](../../web-app/README.md#known-limits) (en anglais).

## Guide de l'utilisateur

La personne qui reçoit la mangeoire n'a pas besoin de ces pages. Son guide est court et non technique :

- [Guide de l'utilisateur](../guide/fr/installation.md)

## Les dossiers du projet

- [Firmware](../../firmware/README.md) (en anglais) : le programme de la carte caméra.
- [Application web](../../web-app/README.md) (en anglais) : le serveur qui reçoit et publie les photos.
- [Modèle 3D](../../3d-model/README.md) (en anglais) : la mangeoire à imprimer.
