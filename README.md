<p>
  ☕ <strong>Si cette carte vous est utile, vous pouvez soutenir le projet :</strong>
</p>

<div style="white-space: nowrap; line-height: 0;">
  <a
    href="https://www.buymeacoffee.com/Marlboro62"
    target="_blank"
    rel="noopener noreferrer"
    style="display: inline-block; text-decoration: none; vertical-align: middle;"
  ><img
    src="https://img.buymeacoffee.com/button-api/?text=Offrir%20un%20caf%C3%A9&emoji=%E2%98%95&slug=Marlboro62&button_colour=FF5F5F&font_colour=ffffff&font_family=Cookie&outline_colour=000000&coffee_colour=FFDD00"
    alt="Offrir un café sur Buy Me a Coffee"
    height="45"
    style="display: block; border: 0;"
  ></a>&nbsp;&nbsp;<a
    href="https://ko-fi.com/M4M2QL45X"
    target="_blank"
    rel="noopener noreferrer"
    style="display: inline-block; text-decoration: none; vertical-align: middle;"
  ><img
    src="https://storage.ko-fi.com/cdn/kofi6.png?v=6"
    alt="Soutenir le projet sur Ko-fi"
    height="45"
    style="display: block; border: 0;"
  ></a>
</div>

# Cartes Imprimantes 3D et bureau

[![Release](https://img.shields.io/github/v/release/Marlboro62/printers)](https://github.com/Marlboro62/printers/releases)
[![HACS Default](https://img.shields.io/badge/HACS-Default-41BDF5.svg)](https://hacs.xyz/)
[![Marketplace Default](https://img.shields.io/badge/Marketplace-Default-41BDF5.svg)](https://www.home-assistant.io/integrations/marketplace/)
[![Licence](https://img.shields.io/github/license/Marlboro62/printers)](LICENSE)
[![Home Assistant 2024.1+](https://img.shields.io/badge/Home%20Assistant-2024.1%2B-41BDF5.svg)](https://www.home-assistant.io/)

[![CI](https://img.shields.io/github/actions/workflow/status/Marlboro62/printers/release.yml?branch=main&label=CI)](https://github.com/Marlboro62/printers/actions/workflows/release.yml)
[![Activité des commits](https://img.shields.io/github/commit-activity/y/Marlboro62/printers)](https://github.com/Marlboro62/printers/commits/main)
[![Forum HACF](https://img.shields.io/badge/forum-HACF-green.svg)](https://forum.hacf.fr/t/84944)

**Deux cartes Lovelace indépendantes, dans un seul fichier**, pour suivre vos imprimantes dans Home Assistant :

| Type | Carte |
| --- | --- |
| `custom:printers-card` | **Imprimantes 3D** : état, impression en cours, caméra en direct, températures, commandes et statistiques |
| `custom:printers-office-card` | **Imprimantes de bureau** : état et alertes (bourrage, plus de papier…), encre ou toner, pièces d'usure, compteurs de pages |

Elles ont le style des cartes MyElectricalData new ([Carte Enedis Linky New](https://github.com/Marlboro62/content-card-linky-new)) et des [Cartes Serveur HA](https://github.com/Marlboro62/serveur-ha-card) : thème bleu nuit, version claire, ou thème Home Assistant.

**Aucune dépendance** : pas de button-card ni de card-mod. Les imprimantes sont **détectées automatiquement**, une par onglet, et chaque élément sans capteur est simplement masqué.

**Français, anglais et allemand** : les cartes et leurs éditeurs suivent la langue du profil Home Assistant, ainsi que ses formats de nombres et d'heure (12 ou 24 h). Une autre langue affiche l'anglais. *The cards follow your Home Assistant profile language: French, English or German (English otherwise).*

### Imprimantes 3D

| Impression en cours | En pause | Erreur |
| --- | --- | --- |
| <img src="https://raw.githubusercontent.com/Marlboro62/printers/main/images/impression.png" alt="Impression en cours" width="300"> | <img src="https://raw.githubusercontent.com/Marlboro62/printers/main/images/pause.png" alt="En pause" width="300"> | <img src="https://raw.githubusercontent.com/Marlboro62/printers/main/images/erreur.png" alt="Erreur" width="300"> |

| Impression terminée | Seconde imprimante | Clair |
| --- | --- | --- |
| <img src="https://raw.githubusercontent.com/Marlboro62/printers/main/images/terminee.png" alt="Impression terminée" width="300"> | <img src="https://raw.githubusercontent.com/Marlboro62/printers/main/images/deux-imprimantes.png" alt="Seconde imprimante" width="300"> | <img src="https://raw.githubusercontent.com/Marlboro62/printers/main/images/impression-clair.png" alt="Clair" width="300"> |

### Imprimantes de bureau

| Laser couleur | Encre basse | Bourrage | Clair |
| --- | --- | --- | --- |
| <img src="https://raw.githubusercontent.com/Marlboro62/printers/main/images/bureau.png" alt="Imprimantes de bureau" width="300"> | <img src="https://raw.githubusercontent.com/Marlboro62/printers/main/images/bureau-encre-basse.png" alt="Encre basse" width="300"> | <img src="https://raw.githubusercontent.com/Marlboro62/printers/main/images/bureau-bourrage.png" alt="Bourrage" width="300"> | <img src="https://raw.githubusercontent.com/Marlboro62/printers/main/images/bureau-clair.png" alt="Clair" width="300"> |

*Aperçus réalisés avec la démo et des valeurs fictives (imprimantes, fichiers et images de caméra inventés).*

**[▶ Essayer la démo en ligne](https://marlboro62.github.io/printers/docs/demo.html)** : les deux cartes, imprimantes 3D en impression, en pause, terminée, en erreur, prête ou éteinte, imprimantes de bureau normales, avec encre basse, bourrage ou en veille, en sombre ou clair, sur téléphone ou PC.

## Intégrations reconnues

### Imprimantes 3D

| Intégration | Où la trouver | État |
| --- | --- | --- |
| **Moonraker** (Klipper : Voron, Creality K1 / Neo, Elegoo Neptune 4…) | HACS, [home-assistant-moonraker](https://github.com/marcolivierarsenault/moonraker-home-assistant) | testée |
| **OctoPrint** | intégrée à Home Assistant | prévue, non testée |
| **PrusaLink** (MK4, Mini, XL, Core One) | intégrée à Home Assistant | prévue, non testée |
| **Bambu Lab** | HACS, [ha-bambulab](https://github.com/greghesp/ha-bambulab) | prévue, non testée |
| **Anycubic** (Kobra S1, S1 Max, Kobra 3…), avec l'ACE Pro | HACS, [anycubic_ha_local](https://github.com/chrisfore/anycubic_ha_local) | prévue, non testée |

### Imprimantes de bureau

| Intégration | Imprimantes | État |
| --- | --- | --- |
| **Internet Printing Protocol (IPP)**, intégrée à Home Assistant | la plupart des imprimantes réseau : HP, Epson, Canon, Brother, Kyocera, imprimantes partagées par CUPS | testée (HP ENVY) |
| **Brother**, intégrée à Home Assistant | Brother laser et jet d'encre (toner, tambour, unité de fixation, courroie, compteurs) | prévue, non testée |
| Intégrations HACS qui donnent les niveaux d'encre en % (Epson Workforce, HP Printer…) | | reconnues d'après le nom des capteurs |

Si votre intégration n'est pas bien reconnue, ouvrez une [issue](https://github.com/Marlboro62/printers/issues) avec la liste des entités de l'imprimante.

## Installation

### Avec HACS (recommandé)

1. Dans HACS, cherchez **Cartes Imprimantes 3D et bureau** et installez-les.
2. Rechargez la page (Ctrl+F5).

Si la carte n'apparaît pas encore dans la recherche de HACS, ajoutez le dépôt à la main : menu **⋮** → **Dépôts personnalisés**, adresse `https://github.com/Marlboro62/printers`, type **Tableau de bord** (Dashboard), puis cherchez **Cartes Imprimantes 3D et bureau**.

### Manuellement

1. Téléchargez [`printers-card.js`](https://raw.githubusercontent.com/Marlboro62/printers/main/printers-card.js) (clic droit → Enregistrer sous) et copiez-le dans `/config/www/`.
2. **Paramètres → Tableaux de bord → ⋮ → Ressources → Ajouter une ressource** : URL `/local/printers-card.js`, type **Module JavaScript**.
3. Rechargez la page (Ctrl+F5).

## Carte Imprimantes 3D — `custom:printers-card`

```yaml
type: custom:printers-card
```

La carte a un **éditeur visuel**. Sans réglage, elle affiche toutes les imprimantes trouvées.

### Ce qu'elle affiche

- **Onglets** : une imprimante par onglet, avec un point de couleur (prête, en impression, en pause, en erreur) et l'avancement. L'onglet choisi est retenu ; sinon la carte ouvre l'imprimante en cours d'impression.
- **Imprimante déclarée deux fois** (Ethernet et Wi-Fi) : un seul onglet. La carte garde la connexion qui répond, et l'Ethernet si les deux répondent.
- **État** : prête, impression en cours, en pause, terminée, annulée, erreur, hors ligne, avec le message de l'imprimante (erreur Klipper, changement de filament…). La carte prend une bordure rouge en cas d'erreur.
- **Impression** : aperçu du fichier (miniature du trancheur), nom, barre de progression, temps écoulé et restant, heure de fin prévue, couche, filament utilisé, vitesse. Après l'impression : « Dernière impression », avec la durée et l'heure de fin. La carte la garde elle-même (dans le navigateur), même quand l'imprimante efface le fichier à la fin.
- **Caméra** : vidéo en direct (flux de Home Assistant, ouvert une fois et gardé quand la carte se met à jour), ou image par image toutes les 5 s (réglable) pour économiser le réseau.
- **Températures** : buse, plateau et caisson, avec la consigne et la puissance de chauffe, ou « Refroidissement » après l'impression ; températures de l'hôte et de la carte mère, ventilateur.
- **Commandes** : pause, reprise, annulation, arrêt d'urgence, retour à l'origine et lumières. **Annuler, l'arrêt d'urgence et l'origine se confirment en deux clics** : le premier arme le bouton (coche orange qui pulse), le second dans les 5 secondes envoie la commande.
- **Statistiques** : nombre d'impressions, temps total, filament total, plus longue impression.
- **Appareil** : adresse IP de l'imprimante, avec un lien vers sa page d'administration, version du micrologiciel, et mise à jour disponible quand l'intégration en propose une (un clic ouvre la fenêtre d'installation de Home Assistant).
- **Alimentation** : si l'imprimante est branchée sur une prise pilotée (prise connectée, module MQTT…), bouton **Allumer**, et **Éteindre** en deux clics (jamais pendant une impression). La prise est trouvée d'après le nom de l'imprimante (`switch.prise_neptune` pour « Neptune 4 Max »), ou indiquée avec `power`. Prise coupée : l'imprimante s'affiche **« Éteinte »** ; prise allumée, le temps que l'intégration revienne : **« Démarrage… »**.
- **Intégration désactivée à l'extinction** (par exemple par une automatisation qui coupe Moonraker quand la prise s'éteint) : l'imprimante reste affichée grâce à son appareil, même sans entités.

Un clic sur un élément ouvre la fiche de l'entité dans Home Assistant.

### Options

| Option | Rôle | Par défaut |
| --- | --- | --- |
| `title` | Titre de la carte | nom de l'imprimante, ou « Imprimantes 3D » |
| `icon`, `icon_color` | Icône et couleur de l'icône | `mdi:printer-3d`, bleu |
| `printers` | Imprimantes affichées, dans cet ordre : appareils, ou `{ device, name, camera, power }` | toutes |
| `power` | `false` : ne pas chercher de prise d'alimentation (sinon, par imprimante dans `printers`) | prise trouvée d'après le nom |
| `camera` | Caméra à afficher, à la place de celle de l'imprimante | caméra de l'imprimante |
| `camera_mode` | `live` (vidéo en direct) ou `snapshot` (image par image) | `live` |
| `camera_refresh` | Rafraîchissement en mode `snapshot` (secondes, 2 au minimum) | `5` |
| `show_job`, `show_camera`, `show_temps`, `show_filaments`, `show_controls`, `show_stats`, `show_device` | Afficher chaque partie (`show_filaments` : emplacements de l'ACE Pro et bobine externe, Anycubic) | `true` |
| `temperature_unit` | Unité des températures : `auto` (celle de Home Assistant), `celsius` ou `fahrenheit` | `auto` |
| `theme` | `v2` (bleu nuit MyElectricalData), `auto` (clair ou sombre selon Home Assistant) ou `ha` (thème Home Assistant) | `v2` |

Exemple avec deux imprimantes, un nom et une caméra choisis :

```yaml
type: custom:printers-card
printers:
  - device: 0123456789abcdef0123456789abcdef
    name: Atelier
    camera: camera.atelier_webcam
    power: switch.prise_atelier
  - 89abcdef0123456789abcdef01234567
```

L'éditeur visuel remplit `printers` pour vous : choisissez les appareils dans la liste.

Chaque température (buse, plateau, caisson, consignes, capteurs de l'hôte ou
de la carte) est convertie depuis l'unité de son entité (°C, °F ou K), puis
affichée dans l'unité choisie. Une entité de buse, de plateau ou de caisson
sans unité est lue en °C, comme avant. La carte ne change que l'affichage, pas
les réglages des entités ni les commandes envoyées à l'imprimante.

## Carte Imprimantes de bureau — `custom:printers-office-card`

```yaml
type: custom:printers-office-card
```

La carte a un **éditeur visuel**. Sans réglage, elle affiche toutes les imprimantes trouvées par les intégrations IPP et Brother.

### Ce qu'elle affiche

- **Onglets** : une imprimante par onglet, avec un point de couleur (prête, en impression, à surveiller, en erreur). Sans onglet retenu, la carte ouvre l'imprimante qui demande votre attention.
- **État** : prête, en veille, impression en cours, arrêtée, erreur, hors ligne, avec la raison en clair : **plus de papier, bourrage papier, capot ouvert, consommable vide ou bas**. La carte prend une bordure rouge en cas d'erreur.
- **Encre ou toner** : une jauge par cartouche, à sa couleur (noir, cyan, magenta, jaune, couleur, noir photo…), avec « Bas » ou « À remplacer » sous le seuil d'alerte (15 % par défaut, ou le seuil donné par l'imprimante).
- **Pièces d'usure** (Brother) : tambour, unité de fixation, courroie, laser, kit papier, avec leur durée de vie restante.
- **Compteurs** : pages imprimées, noir et blanc, couleur, recto verso, et durée depuis le dernier démarrage.
- **Appareil** : adresse IP de l'imprimante, avec un lien vers sa page d'administration, version du micrologiciel, et mise à jour disponible quand l'intégration en propose une (un clic ouvre la fenêtre d'installation de Home Assistant).
- **Alimentation** : si l'imprimante est branchée sur une prise pilotée (prise connectée, module MQTT…), bouton **Allumer**, et **Éteindre** en deux clics (jamais pendant une impression). La prise est trouvée d'après le nom de l'imprimante (`switch.prise_neptune` pour « Neptune 4 Max »), ou indiquée avec `power`. Prise coupée : l'imprimante s'affiche **« Éteinte »** ; prise allumée, le temps que l'intégration revienne : **« Démarrage… »**.
- **Intégration désactivée à l'extinction** (par exemple par une automatisation qui coupe Moonraker quand la prise s'éteint) : l'imprimante reste affichée grâce à son appareil, même sans entités.

Un clic sur un élément ouvre la fiche de l'entité dans Home Assistant.

### Options

| Option | Rôle | Par défaut |
| --- | --- | --- |
| `title` | Titre de la carte | nom de l'imprimante, ou « Imprimantes » |
| `icon`, `icon_color` | Icône et couleur de l'icône | `mdi:printer`, bleu |
| `printers` | Imprimantes affichées, dans cet ordre : appareils, ou `{ device, name }` | toutes |
| `low_level` | Seuil d'alerte de l'encre et du toner (%) | `15` |
| `supplies_sort` | Ordre des cartouches : `color` (noir, cyan, magenta, jaune) ou `level` (de la plus vide à la plus pleine) | `color` |
| `show_supplies`, `show_parts`, `show_counters`, `show_device` | Afficher chaque partie | `true` |
| `theme` | `v2`, `auto` ou `ha` | `v2` |

## Support

Questions et problèmes : uniquement via les [issues GitHub](https://github.com/Marlboro62/printers/issues).

## Voir aussi

[Cartes Serveur HA](https://github.com/Marlboro62/serveur-ha-card) · [Carte Onduleur UPS](https://github.com/Marlboro62/onduleur-ups-card) · [Carte Enedis Linky New](https://github.com/Marlboro62/content-card-linky-new)

## Licence

AGPL-3.0 ([LICENSE](LICENSE)). Les versions publiées avant le 12/12/2026 restent sous licence MIT.

## Nom du projet et forks

Ce dépôt est la seule source officielle de **Cartes Imprimantes 3D et bureau** (releases, HACS, support),
maintenu par [Marlboro62](https://github.com/Marlboro62).

La licence AGPL-3.0 autorise à copier, modifier et redistribuer le code, à condition de rester sous AGPL-3.0, de publier le code source de la version modifiée (y compris pour un service accessible par le réseau) et de conserver les mentions de copyright. Si vous publiez une version modifiée :

- gardez les mentions de copyright du fichier [`LICENSE`](https://github.com/Marlboro62/printers/blob/main/LICENSE) (© Marlboro62) ;
- **donnez-lui un autre nom** et d'autres types de carte (`custom:printers-card` et `custom:printers-office-card` sont ceux de ce dépôt) :
  Home Assistant ne peut pas charger deux cartes du même type, et personne ne doit confondre les deux versions dans HACS ;
- ne la présentez pas comme la version officielle et n'orientez pas vers ce dépôt les demandes
  de support qui concernent votre version.

Une correction ou une idée ? Les **pull requests** et les **issues** sont les bienvenues ici :
elles profitent à tous les utilisateurs.
