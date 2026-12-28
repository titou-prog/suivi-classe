# Classline, version d'essai

Coffre chiffré et synchronisation directe entre appareils. Le dossier `essai/` est **généré** : ne pas le modifier à la main.

- `construire.py` copie les fichiers actuels de Classline et remplace leurs accès au stockage par ceux de `coffre.js`. Il ne modifie aucun fichier hors de `essai/`.
- Même adresse web que la vraie Classline, donc stockage partagé possible : l'essai n'utilise que des noms commençant par `classline-essai`. `tests/essai.py` vérifie que les bases, réglages et fichiers hors ligne de la vraie Classline restent identiques.
- `coffre.js` : chiffrement AES-GCM, clé protégée par le mot de passe (PBKDF2) et par une clé de secours ; datation de chaque élément ; fusion.
- `synchro.js` : échange WebRTC (PeerJS pour la mise en relation), chiffré avec un code à usage unique. Rien n'est écrit avant que les deux appareils aient obtenu le même résultat.
- Limites : la clé reste dans la session du navigateur tant que l'onglet est ouvert ; les copies scannées de « Correction » ne sont pas synchronisées.

Tests : `npm i @noble/ciphers@1 jsqr peer esbuild` dans un dossier donné par `NPM=…`, puis `python3 construire.py`, `node tests/fusion.mjs`, `python3 tests/essai.py`, `python3 tests/vitesse.py`.
