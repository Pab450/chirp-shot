# Assemblage

Cette page explique comment construire, configurer et installer la mangeoire. Avant de commencer, procurez-vous les pièces de la [liste du matériel](hardware.md).

## 1. Imprimer la mangeoire

Un fablab (un atelier de fabrication partagé) avec une imprimante 3D et un poste d'électronique est l'option la plus simple. Vous pouvez imprimer et souder au même endroit. Appelez le fablab ou passez-y d'abord pour vérifier ses horaires d'ouverture et les conditions d'adhésion.

1. Récupérez les fichiers du [modèle 3D](../../3d-model/README.md) (en anglais).
2. Imprimez en PETG (polytéréphtalate d'éthylène glycol). Le PETG résiste mieux à l'extérieur que le PLA (acide polylactique).
3. Utilisez 4 parois et un remplissage élevé.
4. Comptez environ 10 à 15 heures d'impression. Vous n'avez pas besoin de rester près de l'imprimante.

Pour la couleur, utilisez le filament que le fablab a en stock, ou apportez votre propre bobine.

### Facultatif : peindre la mangeoire

1. Poncez légèrement la surface.
2. Appliquez une sous-couche pour plastique.
3. Appliquez une peinture acrylique.
4. Appliquez un vernis extérieur.

## 2. Souder les modules

Le TP4056 a des pastilles à souder, pas de bornes à vis. Soudez ses fils au fablab : vous n'avez pas besoin d'acheter un fer à souder. Suivez la page [câblage](wiring.md).

Réglez le MT3608 sur 5 V avec un multimètre **avant** de le brancher à l'ESP32-CAM. La page [câblage](wiring.md) donne la procédure.

## 3. Flasher le firmware

Utilisez la carte de programmation ESP32-CAM-MB pour flasher (installer) le firmware, le programme de la carte. Suivez les instructions du [firmware](../../firmware/README.md) (en anglais). La carte de programmation ne va pas dans la mangeoire.

## 4. Régler la mise au point de la caméra

La caméra OV2640 est livrée avec une mise au point à l'infini. Un oiseau sur le perchoir est à seulement 15 à 20 cm de l'objectif : les photos sont donc floues. Faites cette étape avant de fermer le boîtier.

1. Tenez l'objectif et tournez-le légèrement dans le sens inverse des aiguilles d'une montre pour le dévisser un peu.
2. Prenez une photo test d'un objet placé à 15 à 20 cm.
3. Répétez les étapes 1 et 2 jusqu'à obtenir une photo nette.
4. Mettez une petite goutte de colle entre l'objectif et son support pour le bloquer.
5. Laissez sécher la colle.

## 5. Assembler les pièces

Suivez cet ordre :

1. Placez le support de batterie au fond du boîtier électronique. Le centre de gravité reste ainsi bas.
2. Installez le TP4056, le MT3608 et l'ESP32-CAM.
3. Alignez la caméra avec le perchoir, derrière la fenêtre transparente.
4. Installez le détecteur de mouvement. Son dôme doit dépasser du boîtier du côté du perchoir.
5. Placez le port USB-C du TP4056 en face de son trou d'accès.
6. Faites sortir les fils par le dessous du boîtier.
7. Installez le panneau solaire dans le toit.
8. Appliquez les règles d'[étanchéité](waterproofing.md) : rendez étanches la fenêtre, le couvercle et le trou des fils, et ajoutez les sachets de gel de silice.
9. Fermez le boîtier.

## 6. Connecter au Wi-Fi

Avant d'installer la mangeoire, testez le signal Wi-Fi à l'endroit prévu. Tenez votre téléphone contre la fenêtre, à l'emplacement exact de la mangeoire. Si le téléphone a un bon signal, l'ESP32-CAM aura aussi un bon signal. Les doubles vitrages isolants récents bloquent une grande partie du signal Wi-Fi.

Au premier démarrage, la mangeoire n'a pas d'identifiants Wi-Fi :

1. Allumez la mangeoire.
2. Sur votre téléphone, connectez-vous au réseau Wi-Fi `ChirpShot-Setup`. La mangeoire crée ce point d'accès.
3. Attendez l'ouverture de la page de configuration (un portail captif). Si elle ne s'ouvre pas, ouvrez un navigateur web.
4. Choisissez le réseau Wi-Fi du lieu.
5. Tapez le mot de passe Wi-Fi et enregistrez.

La mangeoire enregistre les identifiants dans sa mémoire flash. Elle les garde quand la batterie se vide. Si le réseau Wi-Fi change, la mangeoire ouvre de nouveau le point d'accès `ChirpShot-Setup`.

La mangeoire n'utilise pas de carte SD. Elle garde chaque photo en mémoire, l'envoie au serveur, puis l'efface. Pour configurer le serveur, suivez les instructions de l'[application web](../../web-app/README.md) (en anglais).

## 7. Fixer la mangeoire

Fixez la mangeoire avec deux points de fixation (vis ou colliers de serrage). Un seul point de fixation ne suffit pas, car le vent peut faire tourner la mangeoire. Orientez le toit et le panneau solaire vers le sud.

## 8. Tester dehors

Testez la mangeoire complète dehors pendant plusieurs jours avant l'installation définitive. Vérifiez ces points :

- Autonomie : la batterie reste chargée.
- Buée : aucune condensation n'apparaît derrière la fenêtre de la caméra.
- Qualité des photos : les photos sont nettes et bien exposées.

## 9. Liste de contrôle avant l'installation

- [ ] La sortie du MT3608 est réglée sur 5 V, mesurée au multimètre.
- [ ] La mise au point de la caméra est réglée et l'objectif est collé.
- [ ] Le test en extérieur est réussi sur plusieurs jours.
- [ ] Le joint du couvercle, la fenêtre de la caméra et le trou des câbles sont rendus étanches au silicone.
- [ ] Les sachets de gel de silice sont dans le boîtier.
- [ ] Le bot publie les photos dans le vrai groupe WhatsApp.
- [ ] Le signal Wi-Fi est testé contre la fenêtre, à l'emplacement prévu.
- [ ] Un câble USB-C reste sur place pour recharger la batterie en hiver.
