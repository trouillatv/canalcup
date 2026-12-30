# DARTS LIVE

Compteur de fléchettes pour cibles réelles. Le cahier des charges est dans [`docs/cahier-des-charges.md`](docs/cahier-des-charges.md).

Ce dossier est autonome. Il est hébergé provisoirement dans le dépôt Canal Cup, sans rien partager avec lui, et a vocation à passer dans son propre dépôt.

## Lancer

Node 22.18 ou plus récent, aucune dépendance à installer.

```bash
npm test        # moteur 501 et géométrie de la cible
npm start       # prototype sur http://localhost:4173, ouvrable depuis un téléphone du même Wi-Fi
```

## Arborescence

```text
engine/x01.ts      règles X01, fonctions pures
engine/board.ts    zones de la cible et détection de l'impact
prototype/         maquette web interactive (jetable)
tests/             tests automatisés du moteur
build.mjs          assemble le prototype dans dist/
```

`engine/` sera repris tel quel dans l'application Expo. Le match ne stocke que les impacts bruts : scores, tour actif et statistiques sont recalculés à partir d'eux.

## Règles retenues

- Une volée se valide avec trois impacts (bouton Manquée compris), ou plus tôt après un bust ou une sortie.
- Un bust garde ses impacts dans l'historique, rapporte 0 et compte trois fléchettes dans la moyenne.
- L'impact est enregistré quand le doigt se lève. On peut glisser pour corriger, ou sortir de la cible pour annuler.
- En solo, la dernière volée validée peut être annulée.

## État de la phase 1

| Élément | État |
|---|---|
| Moteur 501, double in / double out | Fait, tests automatisés |
| Cible tactile, portrait et paysage | Prototype, vérifié dans un navigateur simulé seulement |
| Deux états de match avec vidéo factice | Prototype |
| Bilan et reprise après rechargement | Prototype |
| Cricket | Maquette visuelle, règles non développées |
| Essai avec de vrais doigts sur plusieurs téléphones | **À faire, conditionne la suite** |
| Application Expo | À créer après cet essai |

## Pile technique

Versions publiées sur npm au 30 décembre 2026 : Expo 58.1.5, React Native 0.89.1, react-native-svg 15.16.2, `@livekit/react-native` 3.2.0 avec son plugin Expo 1.2.0. Les dépendances déclarées ne s'excluent pas, mais aucun build commun n'a été essayé.

LiveKit ne fonctionne pas dans Expo Go : la phase 5 demandera un development build. Les phases 1 à 4 peuvent s'en passer.

## Coût vidéo estimé

Tarifs relevés par recherche web, à revérifier sur les sites officiels avant tout engagement :

- LiveKit Build : gratuit, 5 000 minutes-participants et 50 Go par mois.
- LiveKit Ship : 50 $/mois, 150 000 minutes et 250 Go, puis 0,12 $/Go.
- Supabase Free : gratuit, 200 connexions temps réel, mise en pause après 7 jours sans activité. Pro : à partir de 25 $/mois.

Hypothèse : 1 Mbit/s pour le flux principal reçu, 0,15 Mbit/s par miniature. Le débit réel est à mesurer.

| Scénario | Consommation par heure | Heures par mois en gratuit | Heures par mois avec Ship |
|---|---|---|---|
| 2 joueurs | 120 min, 0,9 Go | environ 41 | environ 275 |
| 4 joueurs | 240 min, 2,3 Go | environ 20 | environ 105 |

Un groupe d'amis tient donc dans l'offre gratuite. S'ajoutent les comptes développeur Apple et Google au moment de publier.

## Points à arbitrer

1. Dépôt dédié pour DARTS LIVE.
2. Identité graphique : palette du prototype ou autre.
3. Capacité maximale d'une salle (proposition : 4).
4. Compte obligatoire en ligne, ou invité avec simple pseudo.
5. Barème du championnat et règles des modes d'entraînement (phases 2 et 4).
