# TESSERA

Un drapeau passé au massicot. Les morceaux sont dans le bac, mélangés, avec des pièces qui n'ont rien à faire là. Tu recolles. Tu trouves le pays. Pip regarde, il aide pas beaucoup.

219 drapeaux en tout. Pays, îles, territoires. Certains se ressemblent beaucoup trop, c'est fait exprès.

## Les salles

Série du jour : 5 drapeaux, les mêmes pour tout le monde, une fois par jour. Pas de rattrapage.
Classique : 5 drapeaux au hasard, tranquille, pas de chrono.
Sprint 90s : 90 secondes, le bac grossit au fil des drapeaux.
Expert : les pièces tournent à 90 degrés et le bac est plein à craquer.

Le score part de 500. Les outils coûtent des points, les fausses pièces aussi. Deviner tôt rapporte plus, si tu te trompes ça pique.

Il y a aussi un carnet de timbres pour les pays retrouvés, et un kiosque pour rejouer les séries des 14 derniers jours.

## Lancer le jeu

Ouvre `index.html` dans un navigateur. C'est tout.

Si tu préfères un serveur local :

```bash
python3 -m http.server 8000
```

Puis http://localhost:8000 dans le navigateur.

## Les fichiers

```
index.html          la page
styles/main.css     tout le style, un seul fichier
js/app.js           le jeu, les écrans, les salles
js/puzzle.js        la découpe des pièces
js/art.js           les dessins, Pip compris
js/audio.js         les petits sons
js/flags.js         les drapeaux dessinés
js/flags-world.js   la liste complète
js/presence.js      le compteur de connectés, anonyme
assets/             icône, Pip, polices
```

Pas de pub. Pas de compte. Rien à installer.

## Licence

© Fyx. Tous droits réservés. Voir le fichier LICENSE.

Les polices dans `assets/fonts/` sont sous licence SIL Open Font License, leurs fichiers de licence sont à côté.

Fait par Fyx. HTML, CSS, JavaScript, canvas. Rien d'autre.
