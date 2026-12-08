# Carte d'attribution des territoires — 3ᵉ circonscription de l'Aude

Carte interactive pour répartir les territoires d'action entre les groupements
LFI de la 3ᵉ circonscription de l'Aude, avec agenda des actions.

**Adresse officielle : https://ednameterra.github.io/Projets-LFI-public/carte-attribution/**

> Le dépôt a été renommé (`carte-circo3-aude` → `Projets-LFI-public`) :
> mettez à jour vos favoris avec l'adresse officielle ci-dessus.

Fonctionne sur navigateur (ordinateur et téléphone), sans installation ni
compte. Page unique autonome : Leaflet, contours communaux via geo.api.gouv.fr,
fond de carte OpenStreetMap.

## Règles d'utilisation

> **Chacun modifie sa propre copie ; les données voyagent uniquement par liens envoyés au coordinateur, qui détient la version de référence.**

### 1. L'adresse officielle
- Une seule adresse (ci-dessus) — mettez-la en favori.
- Ne partagez jamais l'adresse copiée depuis la barre d'adresse après avoir ouvert un lien reçu : utilisez toujours le bouton **« Partager par lien »**.
- Les liens de partage sont **compressés** (sans aucune perte de données) : environ deux fois plus courts qu'avant. Les anciens liens restent compatibles.

### 2. Où sont vos données
- Vos attributions et votre agenda sont enregistrés **dans votre navigateur, sur votre appareil**. Recharger la page ou fermer l'onglet ne perd rien ; changer d'appareil, de navigateur ou d'ordinateur = copie vide.
- Pour passer d'un appareil à l'autre : « Partager par lien » vers vous-même, ou « Exporter (JSON) » puis « Importer ».

### 3. Qui envoie quoi à qui
- Les contributeurs (GA) envoient leurs liens **uniquement au coordinateur** — pas entre eux, pour éviter les versions divergentes.
- Un lien est un **instantané** : après chaque nouvelle modification, **regénérez un lien** et renvoyez-le. Un ancien lien ne contiendra jamais vos changements récents.

### 4. Côté coordinateur
- Ouvrir chaque lien reçu → confirmer la fusion → lire le récapitulatif (« Fusion effectuée : +X communes, +Y groupements, +Z actions »).
- En cas de conflit (commune déjà attribuée chez vous), **votre version prime** et le conflit est compté ; tranchez si un contributeur conteste.
- Après intégration, votre carte devient la référence : regénérez votre propre lien et renvoyez-le à ceux qui en ont besoin.

### 5. Les groupements
- **⏸ désactive** un groupement (GA inactif) : son territoire redevient libre, ses données sont conservées.
- **✕ supprime** définitivement — seulement pour une vraie erreur de création.
- **Ces deux statuts se propagent par les liens** : le destinataire verra le GA retiré ou désactivé chez lui, et un rechargement ne le ré-ajoutera pas.
- Pour rétablir un GA : bouton « Ajouter » dans la liste « GA d'Action Populaire » (panneau de gauche, section repliable).
- Ne pas renommer les 12 GA officiels d'Action Populaire : leurs noms servent à reconnaître les données d'un lien à l'autre.
- Une commune = un seul groupement actif, toujours (anti-doublon automatique).

### 6. En cas de doute
- Un message en haut de la carte explique toujours ce qui vient de se passer (fusion effectuée, rien de nouveau, lien illisible, fusion annulée).
- Si un lien « ne remonte rien » : vérifiez que l'expéditeur l'a **regénéré après** ses modifications.
- **« Tout effacer »** est irréversible — faites d'abord un « Exporter (JSON) ».

## Caractéristiques techniques

- Découpage : 292 communes (291 entières + la partie de Carcassonne en 3ᵉ circo : quartiers Saint-Jacques, Le Viguier, Grèzes, Salvaza) ; Limoux découpée en 3 secteurs, un par GA limouxin.
- Liens de partage : format binaire compact (`#b=`), compatible avec les anciens formats (`#d=`, `#z=`, `#c=`).
- Mode abstention : le bouton « Abstention » (panneau de gauche) colore chaque commune selon son taux d'abstention aux législatives 2022 et 2024, T1 et T2 (sélecteur à quatre tours, classes adaptées à chaque année, légende dynamique affichée sur la carte). Données officielles du Ministère de l'Intérieur (résultats par commune agrégés depuis les bureaux de vote de la 3ᵈ circo, data.gouv.fr), embarquées dans la page — aucun fetch supplémentaire.
- Score LFI : bouton « Colorer la carte · score LFI 2022-2024 » (onglet « Abstention & score LFI ») colore chaque commune selon le score du candidat insoumis·e aux législatives — J. Adda--Netter (NUP) en 2022, P. Andrieu (UG/NFP) en 2024 — en % des suffrages exprimés, classes < 20 / 20–30 / 30–40 / 40–50 / ≥ 50 %, sélecteur à quatre tours partagé avec l'abstention. Données officielles du Ministère de l'Intérieur (résultats définitifs, associés par commune depuis les bureaux de vote de la 3ᵈ circo, data.gouv.fr), embarquées dans la page.
- Résultats par parti : en mode votes, un sélecteur (« LFI · NUPES 2022 / NFP 2024 », RN, Renaissance, LR (uniquement en 2024), UDI, Divers gauche (2022), Reconquête, Réserves de voix LFI) colore chaque commune selon le score du parti aux 4 tours (J. Adda--Netter/J. Rancoule en 2022, P. Andrieu/J. Rancoule en 2024). Les partis sans candidat séparé (PS, PCF, EELV : accords NUPES 2022 / NFP 2024) sont intégrés au score insoumis·e ; les éliminés au 1ᵉʳ tour apparaissent en gris. « Réserves de voix » = delta T2−T1 du score insoumis·e (recul en rouge, gain en violet).
- Priorité porte-à-porte : bouton « Colorer la carte · priorité porte-à-porte » (section « Abstention & votes ») — croisement de deux critères officiels par commune : le score LFI au 1ᵉʳ tour des législatives 2024 (% des suffrages exprimés) et la chute de participation entre le 1ᵉʳ tour de la présidentielle 2022 et celui des législatives 2024 (abstention 2024 − abstention 2022, en points). Score = 50 % score LFI + 50 % chute, chaque critère normalisé entre 0 et 1 sur les 292 communes ; classes du crème (faible) au rouge foncé (haute, score ≥ 0,60). L’infobulle au survol détaille les deux critères et le niveau de priorité ; le panneau liste le top 15 des communes à cibler. Données : Ministère de l’Intérieur (data.gouv.fr), embarquées dans la page. Hors ciblage : communes de moins de 150 hab. et bureaux de moins de 100 inscrits (le porte-à-porte y est peu pertinent).
- Encadrés à deux modes : le panneau « Abstention / votes par territoire » et les infos au survol commutent automatiquement entre abstention (4 tours, pondérées par inscrits) et votes (4 tours du parti affiché, pondérées par exprimés ; en mode réserves : delta 2022 et delta 2024). Les partis sans candidat séparé (PS, PCF, EELV : accords NUPES 2022 / NFP 2024) sont intégrés au score insoumis·e ; les éliminés au 1ᵉʳ tour apparaissent en gris. Limoux sectorisée est comptée intégralement dans chaque groupement détenant un de ses secteurs (note affichée).
- Cantons : le bouton « Cantons » (panneau de gauche) affiche ou masque les frontières internes des 11 cantons de la circonscription (trait blanc pointillé ; seules les frontières internes sont tracées, le contour de la circonscription reste unique). Rattachement commune → canton : Code officiel géographique INSEE 2026 ; tracé : Admin Express (IGN).
- Lieux de vote : bouton « Afficher les lieux de vote » (panneau de gauche, section « Lieux de vote ») — un point par bureau de vote de la circonscription (324 bureaux, dont 11 à Carcassonne situés dans la partie 3ᵉ circo), avec au survol le lieu, le n° de bureau et l’adresse. Source : répertoire électoral unique (REU, table-bv-reu, INSEE 2023, data.gouv.fr), géocodé via api-adresse.data.gouv.fr ; points indicatifs, aucun contour de bureau affiché. Les bureaux de Carcassonne hors 3ᵉ circo sont exclus (test géographique sur la partie 3ᵉ de la commune). Un PDF récapitulatif par bureau, à la charte FI (participation et scores LFI aux T1/T2 2022 et 2024, chute de participation, priorité porte-à-porte), est téléchargeable depuis la section « Lieux de vote » : `bureaux-de-vote-circo3-2022-2024.pdf` (résultats définitifs par bureau de vote, Ministère de l’Intérieur, data.gouv.fr). Au clic sur un point, une fiche par bureau affiche les résultats officiels 2022 (présidentielle T1 et législatives T1, résultats définitifs par bureau de vote du Ministère de l’Intérieur, data.gouv.fr) : inscrits, abstention, exprimés, score LFI (Mélenchon / NUP), chute de participation entre les deux scrutins et priorité porte-à-porte du bureau (score 50 % score LFI + 50 % chute, normalisé sur les bureaux de la circo). En mode « priorité porte-à-porte », les points des bureaux sont colorés selon cette priorité. 320 bureaux couverts sur 324 (renumérotations entre 2022 et le REU 2023). Délimitation des bureaux (quelles adresses relèvent de quel bureau, d’après la table-adresses-reu du REU INSEE, data.gouv.fr) : la fiche de chaque bureau de la carte indique le nombre d’adresses rattachées, et pour les 12 communes à plusieurs bureaux (Carcassonne, Castelnaudary, Limoux, Quillan, Montréal, Bram, Cuxac-Cabardès, Espéraza, Pezens, Val de Lambronne, Val-de-Dagne, Val-du-Faby) la liste des rues avec plages de numéros de chaque bureau — chargée à la demande depuis `bureaux-adresses.json` ; cette délimitation est aussi reprise rue par rue, par bureau, en annexe du PDF. Sur la carte, le bouton « Afficher les zones des bureaux » dessine les emprises des 41 bureaux des 12 communes à plusieurs bureaux (`bureaux-zones.json`, chargé à la demande) : emprises tracées à la main pour Castelnaudary (Google My Maps) ; pour les 11 autres communes, découpage de Voronoi sur la commune : chaque bureau recouvre la zone plus proche de ses adresses OpenStreetMap (addr:housenumber) et de ses voies rattachées (plages de numéros officielles REU, voies géocodées) que de celles des autres bureaux — un bornage tracé au milieu des rues partagées, rempli jusqu’aux limites de la commune ; pas de contour officiel. Le numéro de chaque bureau est placé au centre de sa zone colorée. Quand les zones sont affichées, un fond de rues OpenStreetMap est superposé en semi-transparence par-dessus les couleurs, pour lire les noms de voies dans chaque zone ; un curseur « Opacité des zones » (15 à 85 %) règle la transparence des aplats ; le menu « Carte d'une commune à plusieurs bureaux » zoome sur la commune et isole ses zones (zoomable, moteur OSM, imprimable via Ctrl+P — la carte seule en pleine page) ; à l'affichage, la carte zoome automatiquement sur l'ensemble des zones.
- Bandeau repliable : « Groupements » (en tête de bandeau), « Abstention par territoire », « Répartition », « Agenda des actions » et « Sauvegarde » se plient/déplient (chevron) ; à l’ouverture, tous les onglets sont repliés et aucun groupement n’est sélectionné ; la recherche de commune reste toujours visible.
- Surbrillance : au survol ou à la sélection d'un groupement, son territoire est cerclé d'un liseré double uniforme (halo charbon + trait crème), visible sur tous les fonds et dans tous les modes (attribution, abstention, votes) — même contour partout, pas de mélange noir/blanc. « Territoires libres » ne surligne rien.
- Membres actifs : chaque GA du panneau affiche son nombre de membres actifs et le ratio « habitants par membre actif » (population des territoires attribués ÷ membres actifs) ; le bandeau de statistiques affiche le total et le ratio global. Valeurs relevées en novembre 2025 sur les pages publiques des groupes sur actionpopulaire.fr, puis modifiables d'un clic sur la ligne « N actif·es » du panneau (la valeur modifiée reste personnelle, comme le reste des attributions).
- Territoires par défaut : la page démarre avec les attributions officielles des 12 GA (81 communes et secteurs de Limoux, état de référence décembre 2026 ; 4 GA en pause démarrent désactivés : La Piège, Saint-Pierre-Lagrasse, Corbières occidentales, Sougraigne). Chaque navigateur conserve ensuite ses propres ajustements (attribution, désactivation, membres actifs).
- Actions semées par défaut : 4 actions de référence de novembre 2026 (tractage à Villepinte, collage d’affiches et deux porte-à-porte place de la République à Limoux — export de carte du 4 déc. 2026 ; le doublon « Tractage Villepinte » sans lieu est exclu) apparaissent dans l’agenda de tout nouveau visiteur, rattachées à leur GA (Bram, Limoux Causes Communes) avec position 📍. Chaque navigateur peut les supprimer : la suppression est mémorisée localement et l’action ne réapparaît pas. « Tout effacer » réinitialise aussi ce garde-fou (les actions de référence reviennent, comme les 12 GA).
- Données stockées localement (localStorage), aucune donnée transmise à un serveur.
