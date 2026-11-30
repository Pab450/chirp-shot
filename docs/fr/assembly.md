# Assemblage

Procurez-vous d'abord les pièces de la [liste du matériel](hardware.md). Un fablab avec une imprimante 3D et un poste d'électronique permet d'imprimer et de souder au même endroit. Vérifiez ses horaires et les conditions d'adhésion avant d'y aller.

## 1. Imprimer la mangeoire

1. Récupérez les fichiers du [modèle 3D](../../3d-model/README.md) (en anglais).
2. Imprimez en PETG, avec 4 parois et un remplissage élevé. Utilisez le filament du fablab ou apportez votre bobine.
3. Comptez 10 à 15 heures d'impression. Vous n'avez pas besoin de rester près de l'imprimante.

Facultatif : pour peindre la mangeoire, appliquez dans cet ordre :

1. Un ponçage léger.
2. Une sous-couche pour plastique.
3. Une peinture acrylique.
4. Un vernis extérieur.

## 2. Souder les modules

1. Soudez les fils sur les pastilles du TP4056. Suivez le tableau de la page [câblage](wiring.md).
2. Réglez le MT3608 sur 5 V avec un multimètre **avant** de brancher l'ESP32-CAM. Suivez la procédure de la page [câblage](wiring.md).

## 3. Flasher le firmware

1. Placez l'ESP32-CAM sur la carte de programmation ESP32-CAM-MB.
2. Suivez les instructions du [firmware](../../firmware/README.md) (en anglais).
3. Retirez la carte de programmation. Elle ne va pas dans la mangeoire.
4. Soudez les fils directement sur les broches de l'ESP32-CAM. N'utilisez pas de connecteurs Dupont : le boîtier laisse 12 mm derrière les broches, trop peu pour un connecteur et le pli du fil.

## 4. Régler la mise au point de la caméra

La caméra OV2640 est livrée avec une mise au point à l'infini. Le perchoir est à 15 à 20 cm de l'objectif : les photos sont donc floues. Faites cette étape avant de fermer le boîtier.

1. Tournez légèrement l'objectif dans le sens inverse des aiguilles d'une montre.
2. Prenez une photo test d'un objet à 15 à 20 cm.
3. Répétez les étapes 1 et 2 jusqu'à obtenir une photo nette.
4. Mettez une petite goutte de colle entre l'objectif et son support.
5. Laissez sécher la colle.

## 5. Assembler les pièces

1. Placez le support de batterie au fond du boîtier électronique. Le centre de gravité reste bas.
2. Installez le TP4056, le MT3608 et l'ESP32-CAM.
3. Alignez la caméra avec le perchoir, derrière la fenêtre transparente.
4. Installez le détecteur de mouvement. Son dôme doit dépasser du côté du perchoir.
5. Placez le port USB-C du TP4056 en face de son trou d'accès.
6. Faites sortir les fils par le dessous du boîtier.
7. Installez le panneau solaire dans le toit.
8. Appliquez les règles 3 à 6 de la page [étanchéité](waterproofing.md).
9. Fermez le boîtier.

## 6. Connecter au Wi-Fi

1. Tenez votre téléphone contre la fenêtre, à l'emplacement prévu pour la mangeoire. Vérifiez que le signal Wi-Fi est bon. Les doubles vitrages isolants récents bloquent une grande partie du signal.
2. Allumez la mangeoire.
3. Sur votre téléphone, connectez-vous au réseau Wi-Fi `ChirpShot-Setup`.
4. Attendez la page de configuration. Si elle ne s'ouvre pas, ouvrez un navigateur web.
5. Choisissez le réseau Wi-Fi du lieu.
6. Tapez le mot de passe Wi-Fi et enregistrez.

La mangeoire garde les identifiants dans sa mémoire flash, même quand la batterie est vide. Si le réseau Wi-Fi change, la mangeoire ouvre de nouveau `ChirpShot-Setup`.

La mangeoire envoie chaque photo au serveur, puis l'efface. Pour configurer le serveur, suivez les instructions de l'[application web](../../web-app/README.md) (en anglais).

## 7. Fixer la mangeoire

1. Fixez la mangeoire en deux points, avec des vis ou des colliers de serrage. Avec un seul point, le vent fait tourner la mangeoire.
2. Orientez le toit et le panneau solaire vers le sud.

## 8. Liste de contrôle finale

Testez la mangeoire complète dehors pendant plusieurs jours avant l'installation définitive.

- [ ] La sortie du MT3608 mesure 5 V au multimètre.
- [ ] La mise au point de la caméra est réglée et l'objectif est collé.
- [ ] La batterie reste chargée pendant le test en extérieur.
- [ ] Aucune buée n'apparaît derrière la fenêtre de la caméra.
- [ ] Les photos sont nettes et bien exposées.
- [ ] Le couvercle, la fenêtre de la caméra, le dôme du détecteur, la collerette du bouchon USB et le trou des fils sont scellés au silicone.
- [ ] Les sachets de gel de silice sont dans le boîtier.
- [ ] Le bot publie les photos dans le vrai groupe WhatsApp.
- [ ] Le signal Wi-Fi est bon contre la fenêtre, à l'emplacement prévu.
- [ ] Un câble USB-C reste sur place pour recharger la batterie en hiver.
