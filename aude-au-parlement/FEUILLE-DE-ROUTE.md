# Feuille de route — « L'Aude au Parlement » (quizz + données)

Objectif : un site 100 % factuel (données primaires du Parlement, ODbL) qui confronte les votes réels des élus RN de l'Aude à leur posture politique annoncée, en mettant en avant les votes communs avec la majorité présidentielle. Un quizz en page d'accueil, la page de données complète en « récompense ».

## Étapes

1. **Cadrage & sources** — ✅ fait. Données : API Tricoteuses (Parlement, ODbL). Analyses externes (CGT, Le Cornifleur) seulement en lien attribué en footer, jamais comme source de chiffres.
2. **Périmètre des données** — ✅ fait. 267 scrutins suivis (récents + recherche par thème sur tout l'historique AN), 10 thèmes. Refresh automatique quotidien (workflow GitHub Actions). **Affichage : 3 députés AN RN uniquement** — les sénateurs (Pla, Faucon-Méjean) sont exclus du site (filtre client `chambre === 'AN'`, quizz sans série sénat), le périmètre étant les législatives.
3. **Quizz par député RN** — ✅ fait. 3 séries : Falcon, Rancoule, Jordan — 37 questions, tous sujets mélangés, triées par impact. Chaque question = un vrai scrutin (275 suivis, dont 10 cibles explicites : Garot/déserts médicaux, souveraineté alimentaire, loi d'urgence agricole/acétamipride, aide à mourir, vignes, EnR, panier alimentaire, audiovisuel public). La carte question affiche l'**exposé sommaire de l'amendement** quand c'en est un (12 questions étayées) et un **contexte chiffré sourcé INSEE** quand pertinent (10 questions : chômage Aude 10,5 % vs France 7,3 %, seuil de pauvreté ~1 337 €/mois, T3 2025). La réponse montre le vote réel + position du bloc présidentiel + celle du groupe RN + % global de l'élu + « autres élus » = députés AN uniquement (sénateurs exclus). Questions « à côté » retirées au fil de l'eau (SDIS deuxième lecture, école regroupements).
4. **Annonce chiffrée en fin de quizz** — ✅ fait. Plus de compteur sur les cartes de séries ; à la fin du quizz, encadré « Tous sujets confondus : 45 % des votes des députés RN de l'Aude rejoignent la majorité présidentielle (239 votes) », avec le détail par député et le lien vers la page données.
5. **Page données (`donnees.html`)** — ✅ fait. Fiches (présence, barre de répartition, % bloc présidentiel), sujets vulgarisés (« En clair » + glossaire), tableau par thème des votes communs avec la majorité présidentielle + 3 piliers (services publics / peuple / biodiversité), activité, table de tous les scrutins.
6. **Habillage & légal** — ✅ charte (Fraunces/Inter, 5 couleurs), fondus entre pages. ⚠️ à faire avant campagne : remplacer le placeholder éditeur par nom + contact réel ; vérifier l'absence de pub ; préparer la désactivation du refresh la veille du scrutin (silence électoral).
7. **Déploiement** — ✅ GitHub Pages (main / root), sous-dossier `aude-au-parlement/`. Push via l'app GitHub (séquentiels).
8. **Recette** — ✅ tests locaux à chaque étape (rendu stub DOM) + vérif live (HTTP 200 + marqueurs) après chaque push.
9. **Deux volets** — ✅ fait. **Volet présidentielle** (`presidentielle.html`, statique sourcé) : programme RN (dernier livret 2022 ; pas de livret 2027 officiel à ce jour, Le Pen candidate depuis 07/2026) vs 7 enjeux de l'Aude (pouvoir d'achat/énergie, santé/déserts médicaux, Mercosur/viticulture, audiovisuel public, éolien/biodiversité, SDIS 11, sécurité) — chaque carte cite sa source et renvoie vers les votes. **Volet législatives** (`index.html` quizz + `donnees.html`) : votes réels des 3 députés RN. Navigation entre les deux volets dans tous les headers. `territoire.html` = redirect vers `presidentielle.html`.

## Règles intangibles

- Aucun chiffre sans source primaire vérifiable (scrutin public).
- Pas d'injure ni de qualification pénale des personnes : on montre des votes, on laisse le lecteur conclure.
- Liens externes = attribution claire, onglet séparé.
- Silence électoral : couper le workflow de mise à jour la veille du scrutin à 00h00.
