# TESSERA

Tous les drapeaux du monde en morceaux — recolle le puzzle et retrouve le pays.

## À propos

**TESSERA** est un jeu web de puzzle basé sur les drapeaux du monde. Chaque drapeau est découpé en pièces (comme un massicot), mélangées dans un bac, et il te faut les recoller pour identifier le pays.

Quatre salles différentes, un carnet de timbres à collectionner, un kiosque d'archives sur 14 jours, et un mascotte : Pip le pigeon en bonnet cobalt.

Créé par **w33d**.

## Fonctionnalités

- **4 salles de jeu** : Série du jour, Classique, Sprint 90s, Expert
- **Puzzle par drapeau** : pièces à glisser sur un plateau 3×2, 3×3 ou 4×3
- **Pièces pièges** : certaines pièces du bac ne vont pas sur le drapeau
- **Indices** : indice géographique, révélation des couleurs, deviner "au flair"
- **Carnet de timbres** : collectionne les drapeaux retrouvés et débloque des tampons
- **Kiosque 14 jours** : rejoue les séries passées sans spoiler
- **Sans pub, sans compte, 100% gratuit**

## Comment jouer

1. Ouvre `index.html` dans ton navigateur
2. Choisis une salle depuis le menu d'accueil
3. Glisse les pièces du bac vers le plateau pour recoller le drapeau
4. Une fois assez de vraies pièces posées, tente de deviner le pays ("au flair")
5. Gagne des points, remplis ton carnet

## Installation

Aucune installation requise. Ouvre simplement le fichier `index.html` dans un navigateur moderne.

```bash
# Optionnel : serveur local pour le développement
python3 -m http.server 8000
# puis ouvre http://localhost:8000
```

## Structure du projet

```
jeu web/
├── index.html          # Point d'entrée
├── assets/             # Icônes et images (favicon, pip-peek)
├── js/
│   ├── app.js          # Contrôleur principal et vues
│   ├── art.js          # Dessins au trait (Pip, schémas, logo)
│   ├── audio.js        # Effets sonores
│   ├── flags.js        # Données des drapeaux
│   ├── flags-world.js  # Liste complète des drapeaux
│   └── puzzle.js       # Moteur de puzzle et découpe
└── styles/
    └── main.css        # Feuille de style unique
```

## Licence

Ce projet est sous licence MIT. Voir le fichier [LICENSE](LICENSE).

## Crédits

- Conception et développement : **w33d**
- Mascotte : Pip le pigeon
- Technologies : HTML5 Canvas, CSS, JavaScript vanilla