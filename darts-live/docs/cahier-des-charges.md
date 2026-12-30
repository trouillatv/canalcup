# DARTS LIVE 🎯 — Cahier des charges consolidé

**Destinataire : Claude Code / développeur du projet**  
**Objectif :** réaliser une application mobile pour jouer aux fléchettes réelles entre amis, indépendamment de la marque de la cible.  
**Référence :** cahier des charges DARTS LIVE transmis par le porteur du projet, enrichi des échanges du 31 décembre 2026 et des références VDartsGame. La vision, l’ergonomie, le nom et le séquencement ci-dessous priment sur les propositions précédentes. Les options signalées comme telles restent à valider.

## 1. Vision du produit

Les joueurs lancent de vraies fléchettes, seuls, ensemble devant la même cible ou chacun chez soi. L'application gère les règles, les scores, les tours, les invitations et, pour les parties à distance, la vidéo et l'audio en direct.

L'utilisateur ne souhaite pas jouer aux fléchettes virtuelles sur son écran. Il veut pouvoir utiliser sa cible existante (classique ou électronique), sans connexion Bluetooth obligatoire ni abonnement imposé par un fabricant. Le score est déclaré manuellement par le joueur et calculé automatiquement par l'application. Le jeu repose sur la confiance entre participants.

**Proposition de valeur :** réunir un compteur de fléchettes, une salle de jeu vidéo et un réseau communautaire de joueurs entre amis. L'historique, les profils et le championnat sont essentiels au produit, même s'ils sont développés après le moteur de score. Le dessin de la cible doit privilégier la facilité de sélection plutôt que le réalisme.

## 2. Référence visuelle : VDartsGame

Consulter les références publiques avant de concevoir les écrans, notamment :

- [VDarts Game — Google Play](https://play.google.com/store/apps/details?hl=en&id=tw.com.letswin.vdartsgame)
- [Manuel officiel VDarts H3/H4/H4L — sélection des jeux, page imprimée 8](https://www.vdarts.net/static/vdarts/instruction/en/H3_H4_H4L_User_Manual.pdf#page=9)

La documentation montre une organisation par familles de jeux (01, Cricket, Medley, entraînement), un accès aux rencontres en ligne et un aperçu du score important. Le témoignage du joueur confirme qu'il apprécie la recherche des joueurs connectés, l'invitation directe, les nombreuses variantes et l'affichage des scores. Il signale en revanche des difficultés récentes à jouer en ligne avec sa cible connectée ; ne pas supposer que cette panne est générale ni tenter de réparer VDartsGame.

### Ce qu'il faut conserver comme principes, pas comme assets

| Principe observé / souhaité | Adaptation originale |
|---|---|
| Choix du mode et de la variante | Cartes lisibles avec règles résumées, accès direct à 501 et Cricket |
| Ambiance de jeu / compétition | Tableau de scores contrasté, chiffres très grands, tour actif évident |
| Joueurs connectés | Liste des amis disponibles et invitation privée |
| Partie en temps réel | Scores, joueur actif et vidéo/audio réunis |
| Cible et score bien identifiables | Cible tactile originale, volontairement déformée pour la précision du doigt |
| Entraînement et historique | Statistiques personnelles et ligues amicales |

Créer une identité originale : aucun logo, asset, fond, capture, code, typographie distinctive ni écran VDartsGame à reproduire. Les captures sont des références de compréhension uniquement. Les visuels actuels de l'application n'ont pas tous été fournis : si le joueur transmet ses propres captures de menu, match en ligne et Cricket, les utiliser pour préciser la hiérarchie et les interactions, sans les copier.

### Direction artistique proposée

- Ambiance club de fléchettes moderne : fond bleu nuit/anthracite, score blanc contrasté, accent turquoise ou vert menthe, accent ambre pour le tour actif.
- Chiffres nets, grands et tabulaires ; interface sportive sans surcharge décorative.
- Cible originale composée de tracés interactifs (par exemple SVG compatible React Native, à confirmer au prototype), alternance de secteurs clairs/foncés, doubles et triples bien différenciés. Ne pas utiliser la couleur comme seul indicateur.
- Interfaces adaptées au portrait, au paysage et à la tablette ; contrôles ergonomiques et accessibles, marges tenant compte des zones système.
- Éviter les animations lourdes ou les transitions qui retardent le lancer suivant.

## 3. Parcours utilisateur

### Accueil

- Jouer seul (entraînement, sans compte obligatoire si possible).
- Jouer ensemble (plusieurs personnes sur un téléphone, saisie à tour de rôle) — extension proposée en complément du solo et du jeu distant.
- Jouer en ligne (amis dans des lieux différents).
- Parties planifiées et invitations en attente.
- Amis, historique et championnat.

### Partie en ligne

1. Créer une salle privée et sélectionner le jeu, sa variante et ses règles.
2. Ne pas imposer le nombre exact de participants avant l'invitation. L'hôte fixe une capacité compatible avec les limites techniques, les joueurs rejoignent et il peut démarrer quand les présents sont prêts.
3. Générer un lien privé partageable dans WhatsApp, SMS ou toute autre application. Inviter également les amis connus.
4. L'invité ouvre le lien, choisit son identité ou se connecte, rejoint la salle. Si l'application n'est pas installée, afficher une page d'accueil d'invitation avec instructions d'installation puis reprise de l'invitation. Une version web jouable n'est pas imposée ; à étudier séparément si utile.
5. Lobby : liste des présents, état prêt, micro/caméra, test d'image, heure éventuelle de rendez-vous, annulation ou départ.
6. Démarrage par l'hôte, attribution de l'ordre des tours, affichage clair du joueur actif.
7. Chaque joueur lance ses fléchettes physiques, saisit les impacts et valide sa volée ; passage automatique au joueur suivant.
8. En cas de coupure, conserver la partie et permettre de rejoindre la même session sans doubler un score.
9. Fin du match : gagnant, scores, statistiques, revanche avec les mêmes joueurs.

Les salles planifiées peuvent attendre plusieurs jours avant un rendez-vous. Cela ne signifie pas que la vidéo tourne ou qu'une session temps réel doit rester ouverte pendant plusieurs jours.

## 4. Écran de match — exigence prioritaire

Le téléphone peut être placé à distance de la cible de façon à filmer le joueur et/ou la zone de lancer. C'est le téléphone du joueur qui filme, sans matériel supplémentaire obligatoire. L'orientation choisie dépend du placement physique. Utiliser la caméra frontale par défaut ; prévoir un aperçu local et la possibilité de passer à la caméra arrière si l'appareil le permet.

### État A — c'est mon tour

L'écran privilégie la cible interactive et les trois impacts saisis. La vidéo de l'adversaire doit rester visible simultanément à la cible interactive : petite fenêtre en portrait ou zone côte à côte en paysage. En cas de caméra désactivée, montrer le pseudo ou l'avatar, sans couper le jeu. Le flux du joueur actif reste transmis aux autres.

```text
┌──────────────────────────────────┐
│ 501 • Manche 1       ● Mon tour  │
│ MOI       236      SAM       142 │
├──────────────────────────────────┤
│  ┌─────────┐                     │
│  │ Vidéo   │     aperçu miniature│
│  └─────────┘                     │
│                                  │
│     CIBLE TACTILE AGRANDIE        │
│     doubles / simples / triples │
│      zones de frappe élargies    │
│                                  │
├──────────────────────────────────┤
│ [T20 / 60] [S20 / 20] [—]        │
│ Volée : 80       Restant : 156   │
│ [Manquée] [Annuler] [Valider]     │
└──────────────────────────────────┘
```

### État B — c'est le tour de mon adversaire

La vidéo du joueur actif devient la surface principale ; les scores restent visibles. Ma cible de saisie reste masquée ou inactive. Je ne peux pas enregistrer de score durant le tour d'un autre joueur.

```text
┌──────────────────────────────────┐
│ 501 • Manche 1   ● Tour de Sam   │
│ MOI       156      SAM       142 │
├──────────────────────────────────┤
│                                  │
│         VIDÉO DE SAM             │
│       (joueur / cible réelle)    │
│                                  │
│                             Moi  │
│                            ┌───┐ │
│                            └───┘ │
├──────────────────────────────────┤
│ Dernière volée : 80              │
│ Sam est en train de jouer        │
│ [Micro] [Caméra] [Plein écran]   │
└──────────────────────────────────┘
```

En paysage, disposer côte à côte la vidéo de l'adversaire et la cible interactive du joueur actif. Garder les scores visibles. En portrait, maximiser la surface de la cible et utiliser une vignette vidéo non intrusive. À chaque validation, inverser automatiquement les écrans chez tous les participants : seul le nouveau joueur actif peut saisir ou modifier les impacts de sa propre volée. En présence de plusieurs joueurs, mettre en avant le flux actif et les autres en miniatures ou dans une vue secondaire. Tester la lisibilité à distance.

### Cible tactile : règle non négociable

L'utilisateur ne veut pas devoir cliquer sur un numéro puis un bouton Simple, Double ou Triple. Un clic sur une zone du dessin doit enregistrer directement un impact complet, par exemple T20, D8 ou S15.

- Respecter l'ordre standard des 20 secteurs (20, 1, 18, 4, 13, 6, 10, 15, 2, 17, 3, 19, 7, 16, 8, 11, 14, 9, 12, 5).
- Dessiner des doubles et triples beaucoup plus épais que sur une cible physique. Une géométrie disproportionnée est explicitement souhaitée.
- Représenter idéalement une grande zone simple par secteur, avec le double et le triple directement sélectionnables. Une simplification de la géométrie est autorisée tant que l'ordre et les valeurs de la cible restent compréhensibles.
- Distinguer Bull 25 / Double Bull 50 et prévoir un bouton Manquée (0).
- Retour immédiat : affichage du secteur touché, valeur et éventuellement courte vibration si disponible.
- Possibilité d'annuler le dernier impact enregistré avant validation et de corriger une erreur.
- Interdire la saisie au-delà de trois impacts par volée, ou autoriser une confirmation plus tôt en fin de partie ; le bouton Valider reste une confirmation explicite, pas un simple changement de page.
- Ne pas promettre une précision uniforme : 60 zones principales plus les Bulls ne peuvent pas toutes offrir des cibles tactiles de 44 px sur un petit cercle de smartphone. Tester avec de vrais doigts. Prévoir agrandissement plein écran, mode paysage, zoom ou loupe locale si besoin, ainsi qu'une saisie alternative accessible en secours. Ne jamais obliger le joueur à effectuer deux clics pour un impact dans le parcours standard.

## 5. Règles de jeu

### X01 (priorité MVP)

- 501 en phase 1, puis 301 ; option 701 ultérieure si souhaitée. Le mode de départ est bien le 501.
- Score décroissant, trois fléchettes maximum par volée, manquée = 0.
- Options proposées : simple in / double in ; simple out / double out.
- En Double Out : dépassement du score restant, reste à 1 ou zéro atteint sans double final = bust. Annuler les points de toute la volée et restaurer le score du début de tour. Le Double Bull (50) compte comme double de 25. Terminer la manche lorsqu'une sortie valide est confirmée. Enregistrer les impacts, même en cas de bust, pour l'historique. Aucune saisie supplémentaire après bust ou sortie ; autoriser l'annulation avant validation si erreur de saisie.
- Historique des impacts bruts : secteur, multiplicateur, valeur, position dans la volée, auteur.
- Cas de tests : zéro, score insuffisant, reste à 1 en double out, double bull, exact finish, bust au milieu de volée, sortie anticipée.

### Cricket standard

- Cibles 15, 16, 17, 18, 19, 20 et Bull.
- Trois marques pour fermer une cible ; doubles = 2 marques, triples = 3 marques ; Bull = 1, Double Bull = 2.
- Points de surplus sur une cible fermée par le joueur si elle reste ouverte par au moins un adversaire, selon le mode standard.
- Victoire lorsqu'un joueur a fermé toutes ses cibles et remplit la condition de score prévue par les règles standard.
- Tableau Cricket lisible à l'écran avec marques, état fermé, score et joueur actif.
- Variantes à proposer ensuite : Cut Throat et autres variantes après validation des règles.

### Autres modes à implémenter après le 501

- Around the Clock : progression dans l'ordre des secteurs, règles de validation et variantes à confirmer.
- Entraînement aux doubles et aux triples : objectifs sélectionnés, réussites, tentatives et progression, à définir avec le joueur.
- 301 et Cricket font partie des modes attendus ; les variantes avancées sont à planifier sans retarder la recette initiale du 501.

Les moteurs de règles doivent être des fonctions testables indépendamment de l'interface. Ne pas mélanger les règles avec le code de dessin de la cible ou le transport réseau.

## 6. Joueurs, statistiques et championnat

- Profil : pseudo, avatar facultatif, amis, statut de disponibilité (activable).
- Historique : parties, dates, adversaires, jeux, règles, résultats, volées, détail par manche.
- X01 : moyenne sur trois fléchettes, meilleure volée, 180, taux de victoire, évolution par période.
- Cricket : marques par volée, taux de fermeture, résultats.
- Taux de réussite au double : proposer une définition explicite, ne pas confondre tentatives ciblées de double avec tous les doubles saisis. Si l'intention de viser le double n'est pas enregistrée, présenter une mesure réellement calculable et la nommer correctement.
- Championnat : membres, saisons, journées ou rencontres libres, classement général et entre amis, historique des résultats, points selon un barème explicite à définir avec les utilisateurs. Profils consultables avec toutes les rencontres passées et leurs résultats, progression, records personnels et statistiques collectives. Prévoir trophées, récompenses et défis quotidiens.
- Animations spéciales lors d'un 180, bullseye, belles sorties et victoires ; défis et records entre amis. Les animations restent secondaires et ne retardent jamais la validation d'une volée. **Pas de replay vidéo ni d'enregistrement des appels** dans le périmètre demandé.

## 7. Architecture proposée (à valider avec le développeur)

Architecture retenue comme hypothèse de travail : application native multiplateforme Expo / React Native / TypeScript, Supabase et LiveKit. Valider le choix et la compatibilité des versions avant d'initialiser le dépôt. Une PWA peut être étudiée ultérieurement, mais ne remplace pas la cible iOS/Android demandée.

| Composant | Proposition |
|---|---|
| Développement | Claude Code, dépôt Git existant à préserver si présent |
| Frontend | Expo / React Native / TypeScript ; composants simples et responsives |
| Identité, données et historique | Supabase Auth + Postgres |
| Temps réel | Supabase Realtime pour diffuser les événements de jeu et la présence |
| Audio et vidéo | LiveKit ; jetons d'accès à durée limitée générés côté serveur |
| Publication | Préparation des builds et de la distribution iOS / Android selon les prérequis des stores |
| Invitations | URL HTTPS avec liens profonds, jeton privé expirant, partage système et notifications opt-in |

Vérifier les versions, la compatibilité LiveKit avec Expo, les éventuelles exigences de builds de développement natifs, les configurations de liens profonds et les procédures officielles de publication. Ne pas présumer qu'Expo Go suffit à tous les besoins natifs. La vidéo n'est PAS transportée par Supabase Realtime. Estimer les coûts vidéo (minutes-participants, débit, TURN), base et publication avant engagement. Ne souscrire aucun service payant sans validation.

### Points de vigilance iPhone et Nouvelle-Calédonie

- Tester sur de vrais iPhone et Android : permissions, caméra frontale, micro, lecture audio, interruptions, mise en veille et rotation. Une double caméra simultanée n'est pas requise.
- Tester les invitations avec et sans installation préalable et reprise du lien après installation.
- Tester les appels entre deux réseaux distincts en NC (mobile et Wi-Fi), avec qualité vidéo adaptative et possibilité de continuer à jouer si l'appel est dégradé.
- La vidéo ne doit jamais empêcher la saisie, modifier les règles ni faire perdre les scores.
- Valider les possibilités de reprise après interruption ou passage en arrière-plan ; ne pas supposer que l'appel reste actif dans toutes les situations.

### Modèle de données minimal

- profiles, friendships
- rooms, room_members, invitations
- matches, match_players, legs
- turns, throws
- leagues, league_members, league_matches, seasons, achievements, challenges (phase 4)

Un événement de validation de volée est atomique et idempotent, avec contrôle côté serveur du joueur actif, de la version du match et du nombre d'impacts. La base fait autorité. Realtime notifie ; le client resynchronise en cas de reconnexion. Protéger les salles privées par contrôles d'accès et RLS ; ne jamais exposer la clé de service dans le client. Authentification et pseudonymes ne doivent jamais rendre les URLs privées devinables.

## 8. Phasage de développement demandé

### Phase 1 — Fondation, interface et moteur de score

- Valider la pile technique et l’état de l’éventuel dépôt ; définir le modèle de données, créer la structure et le README.
- Concevoir des maquettes originales de l’accueil, de la cible, des deux états de match, du Cricket et du bilan.
- Prototyper la cible tactile interactive et l’écran de jeu avec zone vidéo factice (aucune intégration vidéo à cette phase).
- Implémenter le moteur de score 501, validation explicite des tours, historique et correction, tests des règles et des cas particuliers.
- Tester réellement les zones tactiles avec des doigts de tailles différentes sur plusieurs téléphones, portrait et paysage ; faire valider la prise en main.

**Critère de GO :** une partie solo au 501 complète et fiable, avec sélection directe des impacts, sans vidéo, sans dépendance réseau obligatoire pour le moteur local, et des tests automatisés documentés.

### Phase 2 — Comptes, profils et historique

- Authentification, pseudonyme, photo, profils, persistance des parties et statistiques.
- Migration et contrôle d'accès des données, règles de confidentialité, tests de sauvegarde et lecture des données.
- Organiser l'ajout progressif des autres modes solo : 301, Cricket, Around the Clock et entraînement doubles/triples.

### Phase 3 — Multijoueur temps réel

- Salles privées, invitations par lien partageable, arrivée progressive, présence et démarrage par le créateur.
- Synchronisation, restriction au joueur actif, inversion automatique des interfaces (avec emplacements vidéo factices), validation atomique des volées.
- Tests sur deux appareils/réseaux, coupures, actualisation/reconnexion, doublons, concurrence, abandon et reprise.

### Phase 4 — Championnat et statistiques

- Classements, historique complet, fiches joueurs, stats individuelles et collectives, records et progression.
- Saisons, trophées, défis quotidiens ; rencontres entre amis et règles de classement.
- Finaliser les modes de jeu et leurs tests avant de les afficher comme disponibles.

### Phase 5 — Audio, vidéo et publication

- Intégrer LiveKit, la caméra frontale et le micro avec consentement, et les dispositions portrait/paysage simultanées.
- Bascule vidéo automatique selon le tour, adaptation du débit, gestion des permissions et interruptions, joueurs à plusieurs, test sur appareils réels.
- Notifications, invitations, recette globale et préparation de la distribution App Store et Google Play.
- Pas de replay vidéo, ni de conservation des appels.

### Hors périmètre initial

- Reconnaissance automatique des impacts par caméra : piste R&D distincte exigeant calibration, angle et résolution suffisants et validation de précision.
- Matchmaking public international, intégration Bluetooth à des cibles propriétaires ou mode local multi-joueurs : éventuellement selon les priorités validées, mais aucune dépendance à une cible électronique.

## 9. Recette : critères d'acceptation

1. Je peux lancer une partie sans cible électronique connectée.
2. Je peux sélectionner directement D8, T20 et un simple sans sélecteur de multiplicateur intermédiaire.
3. Une volée T20 + S20 + manquée compte 80 dans un X01 hors cas particuliers des règles.
4. Je peux corriger un impact avant validation.
5. Un adversaire voit mon score validé, avec bascule du tour sans action manuelle de sa part.
6. Ma cible et la vidéo de l'adversaire sont visibles simultanément à mon tour ; la vidéo du joueur actif devient principale au tour suivant. Seul le joueur actif peut saisir ou corriger ses impacts.
7. Un lien WhatsApp ouvre la bonne salle sur un autre téléphone.
8. Une coupure ou un rechargement ne duplique ni ne détruit les scores validés.
9. Le mode solo fonctionne sans appel vidéo ni compte nécessaire à la phase 1.
10. Le Cricket affiche correctement les marques et la fermeture des cibles.
11. L'historique présente des résultats cohérents à partir des données de match ; chaque fiche joueur expose ses rencontres, et les classements, saisons, records et défis sont fondés sur des règles explicites.
12. Les salles privées ne sont pas accessibles sans autorisation ; caméra et micro ne s'activent jamais sans accord.
13. Les tests sont exécutés et les limites connues on-device documentées ; distinguer tests simulés et vérifications sur appareils réels.

## 10. Consigne de démarrage à Claude Code

Lire ce document entièrement et vérifier l'état réel de tout dépôt existant avant modification. Ne pas écraser un travail déjà réalisé. Proposer d'abord un plan court avec arborescence, choix vidéo et coût estimatif par scénario d'usage ; expliciter les points ouverts. Produire ensuite une maquette interactive de l'écran de jeu et le prototype tactile de la phase 1, avec emplacements vidéo fictifs. Implémenter le moteur 501 avec tests automatisés. Présenter et tester la cible sur téléphone réel avant de commencer les fonctions secondaires. Ne pas commencer par la vidéo. Puis suivre les cinq phases dans l'ordre, avec tests, migrations versionnées, README de lancement et comptes rendus de recette. Privilégier une architecture simple et maintenable ; éviter les abstractions non justifiées. Ne pas publier, engager de dépense, transférer de données ou ouvrir de salle publique sans validation.

**Points à arbitrer au lancement :** identité graphique, capacité maximale du lobby, règles de ligue, compte ou invité, degré de visibilité des amis, détails des règles des modes d’entraînement, besoin éventuel de matchmaking public (hors MVP), budget d'hébergement / vidéo, contraintes iPhone constatées.


**Nom officiel du projet : DARTS LIVE 🎯**
