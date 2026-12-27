© 2026 Tristan Zanchi — tous droits réservés (voir LICENCE.txt).

Classline — PWA iPad V85

V85 : le texte « Données personnelles (RGPD) » est aussi dans Réglages › Application.

Classline — PWA iPad V84

V84 : texte « Données personnelles (RGPD) » précisé (signalements de bug enregistrés en ligne, données des élèves sur
l'appareil seulement).

Classline — PWA iPad V83

V83 : « Signaler un bug » (☰ Menu, ou Réglages › Application). Le message part dans une base privée hébergée à Paris
(Supabase), avec la version, l'écran, l'appareil et l'emplacement des dernières erreurs dans le code. Aucune donnée
d'élève n'est jointe, et l'appli avertit si le message semble citer un élève.

Classline — PWA iPad V82

V82 : déclencheur iTag retiré (V77–V81). On garde l'envoi des copies du téléphone à l'iPad par QR code (V80) ;
photo en touchant l'écran, le bouton rouge ou une télécommande/pédale Bluetooth.

Classline — PWA iPad V81

V81 : iTag — ordre « silence » envoyé au tag à chaque appui, alarme de perte de connexion désactivée.

Classline — PWA iPad V80

V80 : Correction de copies — scanner avec le téléphone et envoyer à l'iPad par QR code.
- iPad : Scan › « 📲 Scanner avec le téléphone (QR code) » affiche un QR code ; le téléphone le scanne et ouvre la page de
  scan dans Chrome, reliée à cet iPad (iTag utilisable sur Android). Fin du scan : « 📲 Terminer et envoyer à l'iPad ».
- Transfert direct d'appareil à appareil (WebRTC, chiffré), même Wi-Fi conseillé. Le serveur public PeerJS ne sert qu'à
  mettre les deux appareils en relation (aucune photo, aucun nom). Confirmation demandée sur l'iPad avant l'import.
- Bibliothèques intégrées : peerjs.min.js (PeerJS 1.5.5, MIT), qrcode.js (qrcode-generator, MIT).

Classline — PWA iPad V79

V79 : iTag — messages d'erreur lisibles dans Bluefy (plus de « undefined »), courte pause après la connexion.

Classline — PWA iPad V78

V78 : iTag — recherche élargie (autres noms, option « afficher tous les appareils Bluetooth »), conseils de connexion
(une seule connexion à la fois, Localisation sur Android, réveil du tag), repli sur tout bouton qui « notifie », et
diagnostic des services si le modèle n'est pas reconnu.

Classline — PWA iPad V77

V77 : Correction de copies — porte-clés iTag comme déclencheur de photo (bouton « 🔘 iTag » de l'écran de scan).
- 1 appui = photo, 2 appuis rapides = annuler la dernière. Le tag bipe brièvement à la connexion ; reconnexion
  automatique s'il se déconnecte.
- Fonctionne avec le Web Bluetooth : Chrome sur Android/ordinateur, ou l'appli Bluefy sur iPad (page de scan
  correction.html?mode=safari, puis .zip à importer). Safari/iOS ne le permet pas : le bouton explique alors quoi faire.

Classline — PWA iPad V60

V60 : Correction de copies — import d'un scan PDF fait avec le scanner intégré de l'iPad.
- Constat (07/12) : sur cet iPad, iOS coupe la caméra en direct dans l'appli de l'écran d'accueil, quelle que soit la
  méthode (même dans une page vide).
- Solution : appli Fichiers › Parcourir › ⋯ › « Scanner des documents » (prise automatique, recadrage), recto puis
  verso pour chaque copie → PDF enregistré sur l'iPad → Scan › « 📥 Importer le scan (PDF) ». Chaque page du PDF
  devient une page de copie (groupées selon « pages par copie »). Fonctionne aussi avec un PDF de Notes ou des photos.
- pdf.js intégré (pdf.min.js + pdf.worker.min.js, Apache 2.0) : lecture hors ligne, rien ne quitte l'iPad.

Classline — PWA iPad V59

V59 : Correction de copies — la caméra essaie automatiquement 3 méthodes et retient celle qui marche :
A. son activé juste avant la caméra (comme le QCM en direct) ; B. caméra + micro demandés ensemble, micro aussitôt
coupé (rien n'est capté) ; C. caméra seule. Écran de scan simplifié (le passage par Safari n'est proposé qu'en cas
d'échec). camtest.html : essais 4 et 5 correspondants.

Classline — PWA iPad V58

V58 : Correction de copies — scan dans Safari (contournement d'un bug d'iOS 16).
- Test du 07/12 (camtest.html) : depuis l'icône de l'écran d'accueil, iOS 16 coupe la caméra en moins d'une seconde,
  même dans une page vide ; dans Safari, elle marche. Ça touche aussi le QCM en direct.
- Scan › « 📋 Copier l'adresse du scan » → à coller dans Safari (correction.html?mode=safari) : page de scan seule,
  sans mot de passe, sans liste d'élèves ni clé IA. Passage continu recto/verso, puis « 📤 Terminer et envoyer à Classline » :
  Safari enregistre un .zip dans Fichiers › Téléchargements.
- Dans Classline : Scan › « 📥 Importer le scan fait dans Safari (.zip) ». Tout reste sur l'iPad (aucun serveur).
  Supprimer ensuite le .zip de Téléchargements et effacer le scan de Safari (bouton prévu).
- JSZip est désormais intégré à Classline (jszip.min.js, MIT) : création/lecture du .zip et des fichiers Word hors ligne.

Classline — PWA iPad V57

V57 : camtest.html — test caméra minimal (aucun autre script), accessible depuis l'écran d'échec de la caméra
(Correction de copies › Scan) ou directement à l'adresse …/camtest.html (dans Safari ou depuis l'icône).

Classline — PWA iPad V56

V56 : caméra « muette » (image noire) dans Correction de copies et QCM en direct.
- Cause probable (diagnostic du 07/12 : flux obtenu mais piste muette dès le départ) : alarmes.js jouait un son
  silencieux par un élément audio au premier toucher (déverrouillage du son des alarmes) ; sur iPad, ce son coupe la caméra.
- alarmes.js ne déverrouille plus le son et ne sonne pas sur les pages caméra (window.SC_CAMERA_PAGE) : l'alarme s'y
  affiche sans son. Pages concernées : correction.html et qcm.html.
- Bip de prise de vue désactivé par défaut ; s'il est réactivé et coupe la caméra, il se désactive tout seul.
- Écran d'échec : bouton « Recharger la page et réessayer » (relance la caméra dans une page neuve).

Classline — PWA iPad V55

V55 : Correction de copies — caméra.
- Le son n'est plus initialisé avant la caméra (activé au premier toucher), attente jusqu'à 8 s, contrôle de l'image noire.
- En cas d'échec : diagnostic détaillé copiable (« 📋 Copier le diagnostic »).
- Nouveau mode « 📸 Appareil photo de l'iPad » : une photo par page avec l'appareil photo natif, rangée automatiquement
  dans les copies (recto/verso) ; disponible dès l'écran de scan et après un échec de la caméra en direct.

Classline — PWA iPad V54

V54 : Correction de copies — la caméra se lance maintenant sur iPad.
- Cause : le cadre vidéo n'avait pas de taille avant la première image ; Safari sur iPad ne démarre pas une vidéo invisible.
- La caméra s'ouvre comme dans le QCM en direct : vidéo visible dès le départ, lecture forcée, vérification qu'une image
  arrive, puis nouveaux essais en 1920×1080 et avec les réglages par défaut si besoin.
- En cas d'échec : message clair (accès refusé, caméra déjà utilisée par le Sonomètre ou le QCM…), bouton « Réessayer »
  et solution de secours « Prendre / importer des photos ».

Classline — PWA iPad V53

V53 : nouvel outil « 📝 Correction de copies » (correction.html), menu ☰ › Outils (activable dans Réglages › Outils).
1. Fiches : fiche élève vierge + version corrigée (PDF, photo ou Word .docx), classe, pages par copie, note sur, arrondi.
2. Barème : l'IA (Gemini ou Claude, clé de Classline) lit la fiche et le corrigé et propose un barème question par question, modifiable.
3. Scan : les copies passent devant la caméra de l'iPad en une seule fois, recto puis verso ; la photo se prend toute seule
   quand la feuille est immobile (bip). Bouton rouge pour la prise manuelle, « Annuler la dernière », « Copie suivante ».
   Import possible de photos déjà prises.
4. RGPD : on encadre une fois la zone du nom ; elle est noircie sur chaque copie avant l'envoi à l'IA. L'IA ne reçoit
   jamais la liste des élèves. L'association copie ↔ élève se fait sur l'iPad (pré-remplissage par ordre alphabétique).
5. Correction automatique de toutes les copies (enregistrée copie par copie, reprise possible après une coupure).
6. Rapport : moyenne, réussite par question, copies à vérifier (IA peu sûre, écriture illisible, page manquante, élève
   non associé, doublon…). Correction en direct : points + / −, reprise d'une page à la caméra, IA relancée sur une copie.
7. Notes « Prénom N. » (classées comme Pronote, « Abs » pour les absents) : copier la colonne pour Pronote, copier le
   tableau, CSV (simple ou détaillé par question), impression. Bouton pour supprimer les photos des copies ensuite.
Données uniquement sur l'iPad (base « correction-db »). Nouveau fichier à déposer : correction.html.

Classline — PWA iPad V51

V51 : Tableau récap › « 📥 Toutes les classes (Excel) » affiche maintenant le détail des malus.
- Nouvelle colonne « Détail des malus » (feuille « Toutes les classes » et feuille de chaque classe) : un malus par ligne, sous la forme « Perturbe le cours - le 03/10/2026 » (date sans l'heure, du plus ancien au plus récent).
- Nouvelle feuille « Détail des malus » : une ligne par malus (Classe, Élève, Malus, Date), pratique pour trier ou filtrer.
- Les malus remis à zéro n'apparaissent pas ; le bouton « Aujourd'hui / Total » s'applique aussi au détail.

Classline (ex-« Suivi de classe ») — PWA iPad V42

V42 : l’appli s’appelle désormais « Classline » (titres, écran d’accueil de l’iPad, menus, messages, licence).
- Aucune donnée n’est touchée : classes, élèves, progression, QCM et sauvegardes restent identiques.
- Les anciennes sauvegardes restent importables.
- Sur l’iPad, le nom sous l’icône de l’écran d’accueil ne change pas tout seul (iOS le fixe à l’installation). Le garder ne pose aucun problème.
  Pour afficher « Classline » : 1) faire d’abord une sauvegarde (Réglages › Sauvegarde) ; 2) supprimer l’icône (ATTENTION : sur iPad, cela efface aussi les données de l’appli) ; 3) depuis Safari, « Sur l’écran d’accueil » ; 4) réimporter la sauvegarde.

Classline — PWA iPad V39

V39 : nouvel outil « 🔊 Sonomètre » (sonometre.html), à cocher dans Réglages › Outils.
- Menu ☰ › En classe › « Sonomètre » (accessible aussi en mode classe : aucune donnée d'élève).
- Thermomètre sonore avec émoji, niveau, pic, nombre d'alertes, % de temps calme, spectre réel, historique des 30 dernières secondes.
- Seuil d'alarme réglable ; au-dessus du seuil : bandeau « chut », bip (ou son choisi, gardé sur l'iPad), affichage figé quelques secondes.
- Tolérance (½ s, 1 s, 2 s au-dessus du seuil avant l'alarme) et durée de l'alerte réglables ; réglages mémorisés.
- « 📺 Grand affichage » : émoji géant + niveau en plein écran, pour projeter au tableau. L'écran de l'iPad reste allumé pendant la mesure.
- « 🪟 Mode flottant » (Picture-in-Picture) proposé seulement si le navigateur le permet (Chrome / Edge sur ordinateur).
- Fonctionne hors ligne (plus aucune bibliothèque chargée depuis Internet).

Classline — PWA iPad V33

V33 : Progression › QCM › onglet « 📄 Fiche (PDF / Word) » — créer un QCM à partir d'une fiche de cours.
- Choisir une fiche PDF ou Word (.docx) enregistrée dans Fichiers (par ex. téléchargée depuis une capsule Digipad).
- Ou l'export complet d'un pad Digipad (.zip) : l'appli liste toutes les fiches PDF/Word du pad (avec le titre de la capsule).
- Le PDF est envoyé tel quel à l'IA (Gemini ou Claude) qui le lit entièrement ; le texte des fiches Word est extrait sur l'iPad.
- Type (vérification rapide / évaluation), nombre de questions, consigne facultative, puis « ▶ Lancer en direct (scan) ».
- Digipad n'autorise pas la lecture directe des pads par une autre appli : on passe par le fichier téléchargé ou l'export du pad.

Classline — PWA iPad V32

V32 : QCM en direct — les cartes QCMCam déjà imprimées (n° 1 à 30) sont reconnues.
- Réglages › Jeu de cartes : « Cartes QCMCam » (par défaut) ou « Cartes QCMScan » (1 à 100).
- Les mêmes cartes servent pour toutes les classes (l'élève n° 5 de chaque classe prend la carte 5, numéros de Progression).
- Onglet Cartes : réimpression à l'identique d'une carte QCMCam perdue.
- Avertissement si un élève a un numéro de carte supérieur à 30.

Classline — PWA iPad V31

V31 : « QCM en direct » (qcm.html) — les QCM se font maintenant directement sur l’iPad, sans QCMCam.
- Menu ☰ › « QCM en direct » : la caméra de l’iPad lit les cartes des élèves (numéro + lettre A/B/C/D selon le sens de la carte).
- Les classes de Classline sont reprises automatiquement, avec les numéros de carte de Progression (inchangés).
- Progression › QCM et Trace écrite : bouton « ▶ Lancer en direct (scan) » : le QCM généré s’ouvre prêt à démarrer, classe présélectionnée.
- Onglet Cartes : impression des cartes de vote nominatives ou numérotées (1 à 20 par page A4). Les cartes QCMCam ne sont pas reconnues : imprimer les nouvelles.
- Séance : question projetée, scan, vignettes des élèves, correction avec répartition, saisie manuelle d’un vote, résultats et note sur 20, export CSV.
- Import : sauvegarde intégrale QCMCam (.json), Markdown, Aiken. Même mot de passe que le reste de l’appli.
- Nouveau fichier à déposer : qcm.html (avec index.html, app.js, sw.js, progression.html, trace.html, version.json, README.txt).

Classline — PWA iPad V29

V29 : QCM pour QCMCam (menu ☰ › QCM, ou onglet 🎯 QCM de Progression) : fichiers de classes avec numéros de cartes stables, QCM express depuis la dictée d’une séance, évaluation de fin de séquence (séances + fiches Trace écrite). Bouton « 🎯 QCM express » dans la fiche de fin de cours.

V28

V28 : fin de cours — bouton « 🎙️ Enregistrer » : l’audio est enregistré puis Gemini l’écoute, le transcrit et remplit titre, contenu et devoirs (la reconnaissance vocale de Safari ne fonctionne pas dans l’appli écran d’accueil).

V27

Nouveautés V27 :
- Page Élèves allégée : sélecteur de classe, 🔎, 🎲 Hasard, 👥 Toute la classe, ↩️ Annuler (seulement après une action). Tout le reste passe dans le menu ☰.
- Menu ☰ (en haut à droite) : En classe, Cours, Suivi des élèves, Classe, Affichage (taille, tri, compteurs, thème), Application.
- Bandeau du cours sur une ligne ; « séance précédente » et devoirs au toucher.
- Module « Trace écrite » intégré (trace.html) : enregistrement, photos du tableau, fiche IA, synthèse, QCM.
  Même mot de passe, classes reprises de Classline, clé Gemini partagée avec Progression.
- Barre de navigation du bas supprimée.

V26

V26 : correctif des mises à jour sur iPad (le service worker restait bloqué sur l’ancienne version) ; « Mettre à jour » réinstalle proprement l’appli sans toucher aux données ; les requêtes vers d’autres sites ne sont plus mises en cache.

V25

V25 : le mot de passe n’est plus demandé deux fois. Après le mot de passe d’ouverture, les fonctions protégées restent accessibles 2 minutes sans le redemander (Progression comprise).

V24

V24 : numéro de version affiché sous le titre ; bandeau « Nouvelle version disponible » + bouton « Rechercher une mise à jour » dans ⚙️ Réglages.
À chaque nouvelle version, modifier aussi version.json.

V23

V23 : bouton ⚙️ Réglages en haut de l’écran (il n’était visible que sur grand écran) ; « 🔐 Mot de passe » aussi sur la page Données.

V22

Nouveautés V22 : mot de passe et « mode classe »
- Réglages (⚙️) › « 🔐 Mot de passe & mode classe » : créer le mot de passe et noter le code de secours.
- À l'ouverture de l'appli (et au retour après X minutes hors de l'appli) : écran de mot de passe, aucune donnée visible avant.
- Mode classe : sur la page Élèves, bonus, malus, toute la classe, aléatoire et annuler restent libres.
  Tout le reste (réglages, données, récap, rapports, comportements, fiche élève, classe, Progression) demande le mot de passe.
- Bouton 🔓/🔒 en haut : « Accès complet » puis « Verrouiller ». L'accès complet se referme seul après X minutes sans toucher l'écran.
- Mot de passe oublié : code de secours. Le mot de passe n'est jamais stocké en clair.

V21

Nouveautés V21 :
- Progression › Réglages › « Emploi du temps Pronote (iCal) » : import du fichier .ics de Pronote (établissement reconnu automatiquement).
  Sur la période couverte, il remplace l'emploi du temps type : cours déplacés, cours supprimés, cours exceptionnels, vacances, jours fériés.
- Semaine : cours déplacés signalés, cours supprimés barrés, événements exceptionnels (DNB blanc…) affichés.
- Classline s'ouvre aussi sur la bonne classe quand un cours a été déplacé.
- Champ « lien iCal » avec actualisation automatique, si Pronote autorise la lecture directe.

V20

Corrections V20 :
- Sons bonus/malus : ne s'arrêtent plus après plusieurs attributions (audio réveillé à chaque toucher, nouvelle source à chaque son,
  boucle de silence pour passer outre le commutateur silencieux, secours par éléments audio en rotation).
- Rapport des 5 malus : toujours « 5 malus » (plus le décompte total), dates seules sans l'heure, phrase explicative claire pour les familles.

V19

Nouveautés V19 : module « Progression des classes » (progression.html)
- Emploi du temps Martel (semaines Q1/Q2) et Vayrac pré-rempli, calendrier 2026-2027 (vacances, jours fériés).
- Classline s'ouvre sur la classe du cours en cours (ou du suivant), avec la séance précédente et le travail à faire.
  Boutons ◀ Cours précédent / Cours suivant ▶ si l'emploi du temps a changé.
- Fin de cours : dictée, reformulation par Claude (clé API dans Progression › Réglages), séquence, travail à faire et date « Pour le » calculée.
- Fenêtre « Reporter dans Pronote » : titre, contenu et travail à copier, case « fait dans Pronote ».
- Semaine, historique par classe, progressions par classe ou par niveau (CSV, impression/PDF), archives annuelles et fil conducteur.
- Export des cours vers le Calendrier (.ics) avec alerte avant chaque cours.

Mise à jour : déposer index.html, app.js, verrou.js, sw.js, progression.html, trace.html, version.json et README.txt à la racine du dépôt (remplacer les anciens).
Sur l'iPad : fermer complètement l'application puis la rouvrir deux fois (la barre latérale doit afficher la dernière version).

— Historique —
Classline — PWA iPad V18

Nouveautés V18 :
- Bouton « ← Retour à l'accueil » sur les pages Comportements, Récap, Rapports et Données.
- Barre de navigation du bas visible sur iPad (elle disparaissait entre 700 et 1100 px de large : plus aucun moyen de revenir en arrière).
- Sons réparés : fichiers audio générés (ignorent le commutateur silencieux), déverrouillage au premier toucher, Web Audio en secours.
  Réglages : interrupteur des sons + boutons de test (bonus / malus / alarme).
- Nouvel écran « Tableau récap » : noms uniquement, sans photos, bonus / malus / solde, tri par colonne, détail par comportement, période Total / Aujourd'hui, copie CSV, impression.
- Remise à zéro séparée des bonus et des malus (⚙️ de la classe, ou page Récap), en plus de « tout remettre à zéro ».
  Les malus se cumulent : un bonus n'interrompt jamais le décompte vers l'alerte des 5 malus (palier à 5, 10, 15…).
  Remettre les malus à zéro relance le décompte à 0.

V18 : vignettes élèves compactes (petites / moyennes / grandes, bouton 🖼️), en-tête réduit, choix bonus/malus en grille sans défilement,
  recherche qui garde le clavier ouvert.

Pour GitHub Pages : remplacer les fichiers existants à la racine du dépôt par ceux de ce dossier.
Sur l'iPad : fermer complètement l'application puis la rouvrir deux fois pour charger la V18 (la barre latérale doit afficher « V18 »).
