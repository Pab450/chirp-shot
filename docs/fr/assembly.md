# Assemblage

Procurez-vous d'abord les pièces de la [liste du matériel](hardware.md). Un fablab avec une imprimante 3D et un poste d'électronique permet d'imprimer et de souder au même endroit. Vérifiez ses horaires et les conditions d'adhésion avant d'y aller.

Il vous faut un tournevis cruciforme. Tous les autres assemblages sont des clips, des glissières ou des bagues qui se verrouillent en tournant (baïonnettes). Rien n'est collé, rien n'est scotché.

![Vue éclatée de la mangeoire](../../web-app/public/images/assembly/exploded.jpg)

## 1. Imprimer la pièce test

![Pièce test : un bloc, un rail et un bras](../../web-app/public/images/assembly/step-00-test-coupon.jpg)

La pièce test vérifie votre imprimante en 40 minutes, avant 33 heures d'impression.

1. Imprimez `test_coupon.stl` avec les réglages de l'étape 2.
2. Clipsez le bras sur le poteau. Il doit cliquer à chaque cran quand vous le tournez.
3. Glissez le rail sur le tenon (le bloc en queue d'aronde). Il doit glisser, puis tenir quand vous tirez vers le haut.
4. Glissez votre carte TP4056 dans la fente. Elle doit entrer sans forcer et ne pas bouger.
5. Passez le dôme de votre AM312 dans le trou rond.
6. Vissez une vis M3 × 12 dans le bossage. Elle doit entrer en serrant.
7. Enfoncez votre cordon de 2 mm dans la rainure. Il doit tenir seul et dépasser un peu.

Un assemblage est trop serré ou trop lâche ? Changez `fit_slide`, `fit_snug` ou `detent_bump` dans [`params.scad`](../../3d-model/src/params.scad). Exportez à nouveau les fichiers et réimprimez la pièce test.

## 2. Imprimer la mangeoire

1. Récupérez les fichiers du [modèle 3D](../../3d-model/README.md) (en anglais). Son tableau donne l'orientation, le temps et le poids de chaque pièce.
2. Imprimez en PETG : 4 parois, 40 % de remplissage, couches de 0,2 mm. Aucune pièce n'a besoin de support.
3. Comptez environ 33 heures d'impression et 590 g de PETG. Vous n'avez pas besoin de rester près de l'imprimante.

Facultatif : pour peindre la mangeoire, appliquez dans cet ordre :

1. Un ponçage léger.
2. Une sous-couche pour plastique.
3. Une peinture acrylique.
4. Un vernis extérieur.

## 3. Souder les modules

1. Soudez les fils sur les pastilles du TP4056. Suivez le tableau de la page [câblage](wiring.md).
2. Réglez le MT3608 sur 5 V avec un multimètre **avant** de brancher l'ESP32-CAM. Suivez la procédure de la page [câblage](wiring.md).
3. Montez un connecteur 2 broches (JST-PH ou équivalent) sur le câble du panneau solaire. Laissez 15 cm de câble de chaque côté : vous le branchez quand la maison se pose.

## 4. Flasher le firmware

1. Placez l'ESP32-CAM sur la carte de programmation ESP32-CAM-MB.
2. Suivez les instructions du [firmware](../../firmware/README.md) (en anglais).
3. Retirez la carte de programmation. Elle ne va pas dans la mangeoire.
4. Soudez les fils directement sur les broches de l'ESP32-CAM. N'utilisez pas de connecteurs Dupont : le boîtier laisse 12 mm derrière les broches, trop peu pour un connecteur et le pli du fil.

## 5. Régler la mise au point de la caméra

La caméra OV2640 est livrée avec une mise au point à l'infini. Le perchoir est à 19 cm de l'objectif : les photos sont donc floues. Faites cette étape avant de fermer le boîtier.

1. Tournez légèrement l'objectif dans le sens inverse des aiguilles d'une montre. Un quart de tour déplace la zone nette d'environ 10 cm.
2. Prenez une photo test d'un objet à 19 cm.
3. Répétez les étapes 1 et 2 jusqu'à obtenir une photo nette.

Facultatif : mettez une goutte de vernis à ongles sur le filetage de l'objectif. La mangeoire ne vibre pas : le filetage tient en général seul.

## 6. Mettre la caméra dans son support

![L'ESP32-CAM glisse dans son support](../../web-app/public/images/assembly/step-01-camera.jpg)

1. Tenez le support, ses deux bras vers vous.
2. Glissez l'ESP32-CAM entre les deux rails, caméra devant, antenne en haut.
3. Poussez jusqu'au clic de la carte sous les deux petites bosses du haut.

## 7. Clipser le support dans le boîtier

![Le support se clipse sur les deux poteaux du boîtier](../../web-app/public/images/assembly/step-02-camera-in-box.jpg)

1. Tenez le support au-dessus des deux poteaux, derrière la fenêtre ronde, caméra devant.
2. Poussez vers le bas. Les deux axes descendent dans les rainures des poteaux et cliquent dans leurs trous.
3. Tournez le support jusqu'à ce que la caméra regarde droit par la fenêtre. Il clique tous les 5 degrés, de 10 degrés vers le bas à 10 degrés vers le haut.

## 8. Monter le détecteur de mouvement

![La coupelle du PIR glisse entre deux guides](../../web-app/public/images/assembly/step-03-pir.jpg)

1. Glissez la carte AM312 dans sa coupelle par le côté. Le dôme passe par le trou de devant, les broches par la fente de derrière.
2. Passez le joint torique 9 × 2 mm autour de la base du dôme.
3. Glissez la coupelle entre ses deux guides, sur la face avant. Plus elle descend, plus elle presse le joint.

## 9. Monter la batterie et les modules

![Support de batterie dans son logement, modules dans les glissières](../../web-app/public/images/assembly/step-04-battery-modules.jpg)

1. Posez le support de batterie dans le logement du fond, à l'arrière. Les fils sortent aux deux bouts.
2. Glissez le TP4056 dans les glissières de droite. Sa prise USB-C se place devant le trou rond de la paroi droite.
3. Glissez le MT3608 dans les glissières de gauche.
4. Enfoncez les deux connecteurs Wago dans leur support, à l'avant gauche, ouvertures vers la caméra.
5. Branchez les fils. Suivez le tableau de la page [câblage](wiring.md).
6. Rangez les fils dans l'espace derrière la batterie et entre la batterie et la caméra.

## 10. Monter le presse-étoupe et fermer le boîtier

![Presse-étoupe par-dessous, couvercle avec son sachet de silice](../../web-app/public/images/assembly/step-05-gland-lid.jpg)

1. Passez le presse-étoupe PG7 dans le trou du fond, par-dessous. Serrez son écrou à la main, à l'intérieur.
2. Passez le câble solaire par le presse-étoupe. Serrez son chapeau à la main.
3. Enfoncez le cordon de 2 mm dans la rainure sous le couvercle. Coupez-le à la longueur, bout à bout.
4. Glissez un sachet de gel de silice entre les deux rails sous le couvercle.
5. Posez le couvercle sur le boîtier. Les doigts sous le couvercle tiennent la batterie, les modules et la coupelle du PIR.
6. Vissez les quatre vis M3 × 12 du couvercle.

## 11. Poser le boîtier sur le socle

![Le boîtier se pose sur son assise](../../web-app/public/images/assembly/step-06-box-on-base.jpg)

1. Posez le boîtier sur son assise, fenêtre devant. Le presse-étoupe entre dans la poche du socle.
2. Rangez le câble solaire dans la poche, puis faites-le sortir par l'arrière. Il fait une boucle au point bas : l'eau goutte là, au-dessus du trou d'évacuation.

## 12. Poser le toit sur la maison

![Les deux pans du toit et le panneau solaire](../../web-app/public/images/assembly/step-07-roof.jpg)

1. Posez le pan avant sur la maison. Vissez ses deux vis, près du faîtage.
2. Posez le pan arrière sur la maison. Son rabat de faîtage couvre le haut du pan avant. Vissez ses deux vis.
3. Passez le câble du panneau par le trou près du faîtage du pan arrière.
4. Glissez le bord haut du panneau sous la lèvre, côté faîtage. Couchez le panneau dans son logement.
5. Glissez la barre de verrouillage dans les cinq plots, par la droite, sur le bord bas du panneau. Sa pointe clique derrière le dernier plot.

## 13. Poser la maison sur le socle

![La maison se pose 8 mm en avant, puis recule](../../web-app/public/images/assembly/step-08-house.jpg)

1. Branchez le connecteur du panneau sur celui du boîtier.
2. Tenez la maison 8 mm en avant de sa place. Descendez-la sur le socle : ses rails passent sur les six tenons.
3. Reculez la maison de 8 mm. Les rails se bloquent sous les tenons : la maison ne peut plus se soulever.

## 14. Monter la fenêtre de la caméra

![Joint torique, disque de bouteille et bague](../../web-app/public/images/assembly/step-09-window.jpg)

1. Tracez au compas un cercle de 33 mm sur la partie la plus plate d'une bouteille en plastique transparent. Découpez le disque aux ciseaux.
2. Posez le joint torique 26 × 2 mm dans la rainure du bossage de la fenêtre.
3. Posez le disque sur le bossage.
4. Posez la bague : ses trois ergots entrent dans les trois encoches du bossage.
5. Tournez la bague dans le sens des aiguilles d'une montre jusqu'au clic. La bague empêche aussi la maison d'avancer.

## 15. Monter le bouchon USB

![Le bouchon USB passe par le pignon droit](../../web-app/public/images/assembly/step-10-usb-plug.jpg)

1. Posez le joint torique 17 × 2 mm dans la rainure du bouchon.
2. Passez le bouchon par la fenêtre ronde du pignon droit, jusque dans le boîtier.
3. Tournez-le dans le sens des aiguilles d'une montre jusqu'au clic.

Pour recharger : tournez le bouchon dans l'autre sens et tirez-le. Branchez le câble USB-C par la fenêtre.

## 16. Monter l'auge et le perchoir

![L'auge et le perchoir glissent sur l'avant](../../web-app/public/images/assembly/step-11-trough-perch.jpg)

1. Glissez les deux languettes de l'auge sous l'avant du socle. Les deux longerons longent les côtés du socle et cliquent dans leurs encoches.
2. Glissez les deux bras du perchoir dans les deux plots de l'auge. Les languettes au bout des bras cliquent derrière les plots.

Pour nettoyer l'auge : écartez un peu le bout des deux longerons, puis tirez l'auge vers l'avant.

## 17. Connecter au Wi-Fi

1. Tenez votre téléphone contre la fenêtre, à l'emplacement prévu pour la mangeoire. Vérifiez que le signal Wi-Fi est bon. Les doubles vitrages récents bloquent beaucoup de signal.
2. Allumez la mangeoire.
3. Sur votre téléphone, connectez-vous au réseau Wi-Fi `ChirpShot-Setup`.
4. Attendez la page de configuration. Si elle ne s'ouvre pas, ouvrez un navigateur web.
5. Choisissez le réseau Wi-Fi du lieu.
6. Tapez le mot de passe Wi-Fi et enregistrez.

La mangeoire garde les identifiants en mémoire flash, même quand la batterie est vide. Si le réseau Wi-Fi change, la mangeoire ouvre à nouveau `ChirpShot-Setup`.

La mangeoire envoie chaque photo au serveur, puis l'efface. Pour installer le serveur, suivez les instructions de la [web app](../../web-app/README.md) (en anglais).

## 18. Fixer la mangeoire

![La mangeoire terminée](../../web-app/public/images/assembly/step-12-done.jpg)

Choisissez une des deux façons :

- **Fixée :** deux vis ou deux colliers de serrage dans les deux pattes à l'arrière du socle. Avec un seul point, le vent fait tourner la mangeoire.
- **Suspendue :** une cordelette dans les deux trous du rabat de faîtage. Les trous sont au-dessus du centre de gravité : la mangeoire pend droit, à 5 degrés près, de l'auge vide à l'auge pleine.

Tournez le pan arrière du toit, avec le panneau solaire, vers le sud.

## 19. Liste de contrôle finale

Testez la mangeoire complète en extérieur pendant plusieurs jours avant l'installation définitive.

- [ ] La sortie du MT3608 mesure 5 V au multimètre.
- [ ] La mise au point de la caméra est réglée.
- [ ] Le support de la caméra est cliqué à l'angle qui cadre le perchoir.
- [ ] La batterie reste chargée pendant le test en extérieur.
- [ ] Aucune buée n'apparaît derrière la fenêtre de la caméra.
- [ ] Les photos sont nettes et bien exposées.
- [ ] Le cordon du couvercle, le joint de la fenêtre, le joint du PIR et le joint du bouchon USB sont en place.
- [ ] La bague de la fenêtre et le bouchon USB sont tournés jusqu'au clic.
- [ ] Le presse-étoupe est serré, avec une boucle d'égouttage dessous.
- [ ] Le sachet de gel de silice est sous le couvercle.
- [ ] Le bot publie des photos dans le vrai groupe WhatsApp.
- [ ] Le signal Wi-Fi est bon contre la fenêtre, à l'emplacement prévu.
- [ ] Un câble USB-C reste sur place pour recharger la batterie en hiver.
