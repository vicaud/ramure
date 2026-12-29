# Publier une version

1. Changer le numéro dans `app/package.json` et `setup.nsi`.
2. Ajouter la version en haut de `app/nouveautes.js` et de `NOUVEAUTES.md`.
3. Ajouter dans `anglais.txt` la traduction des nouveaux textes (`npm run anglais` signale les oublis).
4. Lancer `npm run maj` : le dossier `maj/` reçoit le paquet et son annonce, et `web/` la version iPhone (`telephone.mjs`).
5. Envoyer le tout sur `main`. Chaque Ramure ouvert le trouve en quelques heures, ou tout de suite avec « Chercher une mise à jour ».

GitHub fabrique alors tout seul les fichiers Windows, Linux et Android de la nouvelle version, avec en tête le tableau de `TELECHARGER.md`. Si un appareil s’ajoute, le mettre dans `TELECHARGER.md`, `README.md` et `LISEZMOI.md`.

Une mise à jour qui ne s’ouvre pas deux fois de suite est écartée toute seule, et la version de l’installateur revient.
