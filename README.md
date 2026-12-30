# Micro Math

Site d'entraînement de la collection **Micro Math** : mathématiques de l'enseignement primaire, de la 1re à la 6e année, adapté au programme marocain.

- Parcours par année, unité et leçon, avec « Je retiens », renvoi à la page du manuel et exercices corrigés.
- Profils enfants, points, étoiles, série de jours, défi du jour.
- Espace adulte protégé par un code : suivi de chaque enfant, limite de temps, heures autorisées, pause, verrouillage sur l'année.

## Structure

- `index.html` : le site complet (un seul fichier, aucune dépendance serveur).
- `source/` : les sources (`data.js` contenu des manuels, `gen.js` générateurs d'exercices, `app.js` application, `shell.html` mise en page). Reconstruire avec `python3 source/build.py`.
- Pages des leçons : `build.py` crée aussi une page par leçon (`/CE2/<titre-de-la-lecon>/`) avec « Je retiens », 3 exemples corrigés et un bouton vers la leçon dans le site (`/#manuel/<année>/<page>`). Elles sont ajoutées au `sitemap.xml`. La construction demande Node.js (`source/lecons.js` lit `data.js` et `gen.js`).
- « J'ai compris ! » : exercices corrigés du manuel, une question de chaque partie de chaque leçon. Données dans `source/compris/<année>.json` (même ordre que les leçons de `data.js`, vérifié par `build.py`), affichage dans `source/compris.js`. Adresses : `/#compris`, `/#compris/ce2`, `/#compris/ce2/5`. `build.py` copie les données dans `/compris/` et les ajoute aux pages des leçons.
- « Calcul mental » : les bandeaux « Calcul Mental » des manuels, en séries de 6 questions sur une ardoise, avec 3 choix (2 quand la question n'a que 2 réponses possibles) et la lecture à voix haute. Données dans `source/mental/<année>.json` (même ordre que les leçons de `data.js`), affichage dans `source/mental.js`. Adresses : `/#mental`, `/#mental/ce2`, `/#mental/ce2/5`, `/#mental/ce2/5/2` (deuxième série). `build.py` vérifie les données et les copie dans `/mental/`.
- « Espace enseignant » : `/enseignants/`, les solutions des manuels, ouvertes par un code. Tout est chiffré (`enseignants/p/*.bin`) ; ni les solutions ni les codes ne sont dans ce dépôt. Page dans `source/enseignants.html`, codes gérés par `outils/enseignants.py` avec un dossier secret gardé hors du dépôt.
- Menu du haut : « Accueil », « Espace élève », « Espace parents » et « Espace enseignant » (`#menu` dans `source/shell.html`, ouverture des listes dans `source/app.js`). Test : `node tests/menu.js`.
- Page d'accueil : `source/accueil.js` et `source/accueil.css` (hero, visite guidée « Découvrir », étapes, application). Les phrases et l'ordre de la visite sont dans `PARCOURS` ; ses images et la place des boutons viennent de `outils/captures_visite.js`, à relancer quand l'interface change. Les images de `accueil/` sont de vraies captures du site : `node outils/captures_accueil.js` les refait. Test : `node tests/accueil.js`.
- `og-image.jpg` : image de partage (WhatsApp, Facebook), 1200 × 630.

## Mise en ligne

Le site est servi par Cloudflare (Worker `micro-math`, fichiers statiques seulement) : chaque modification de `main` est publiée automatiquement en une minute environ. Réglages dans `wrangler.jsonc`, fichiers non publiés dans `.assetsignore` (25 Mio maximum par fichier). Adresse principale : `micromathma.com` ; `micromath.ma` y passe sur la même page, avec les profils de l'appareil (`transfert.js` et `transfert/`, test : `node tests/transfert.js`). Le DNS des deux est géré dans Cloudflare ; `www` redirige vers l'adresse sans `www`.

© 2025 Dar Ouma. Tous droits réservés. Toute reproduction ou diffusion, même partielle, est interdite sans l'autorisation écrite de l'éditeur.

## Application mobile

Tout se règle dans `source/mobile-app.json` : boutons, badges, « Bientôt disponible », QR codes, page `#application` (l'ancienne adresse `#android` marche aussi), section jaune de l'accueil, démonstration et voix. Pour activer une boutique :

1. mettre le badge officiel français dans `badges/` (voir `badges/LISEZMOI.md`) ;
2. mettre le lien officiel dans `storeUrl` et `enabled` à `true` ;
3. refaire le site (`python3 source/build.py`) et publier.

Chaque boutique est indépendante. Un lien qui n'est pas celui de la boutique officielle, ou un badge absent, arrête la fabrication avec une explication. Pas de téléchargement direct d'APK. Test : `node tests/application.js` (il fabrique lui-même les quatre cas).

## Guide d'emploi

Le QR code de l'accueil ouvre `/guide-emploi/`, une page publique faite par `source/build.py` à partir de `source/guide-emploi.html`. Ne jamais changer cette adresse. Ses images viennent de `outils/captures_visite.js`.

## Politique de confidentialité

`/confidentialite`, donnée à Google Play, est faite par `source/build.py` à partir de `source/confidentialite.html`. Ne jamais changer cette adresse. À relire à chaque nouvelle version de l'application.

## QR codes des manuels

Les QR imprimés dans les livres pointent vers des liens fixes : `https://micromathma.com/app` (général) et `https://micromathma.com/app/ce2` (un par manuel : cp, ce1, ce2, cm1, cm2, ce6). Ces adresses ne doivent jamais changer.

- `source/build.py` crée les pages `app/` (`python3 outils/app_liens.py` les refait seules) à partir de `source/application.html`, `source/mobile.js` et `source/mobile.css`.
- Un téléphone ou une tablette Android va vers Google Play, un iPhone ou un iPad vers l'App Store, seulement si l'application y est activée. Sinon, et sur ordinateur, la page « Télécharge Micro Math » s'affiche, avec « Continuer sur le site » vers la bonne année. `?choix` montre toujours la page. Un iPad récent se présente comme un Mac : il choisit lui-même.
- `python3 outils/qr.py micromathma.com qr/` génère les QR (SVG vectoriel, PNG 300 dpi avec titre, planche PDF A4). Dépendances : `pip install qrcode pillow reportlab`.
