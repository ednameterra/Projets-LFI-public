# Feuille de route — « L'Aude au Parlement » (quizz + données)

Objectif : un site 100 % factuel (données primaires du Parlement, ODbL) qui confronte les votes réels des élus RN de l'Aude à leur posture politique annoncée, en mettant en avant les votes communs avec la majorité présidentielle. Un quizz en page d'accueil, la page de données complète en « récompense ».

## Étapes

1. **Cadrage & sources** — ✅ fait. Données : API Tricoteuses (Parlement, ODbL). Analyses externes (CGT, Le Cornifleur) seulement en lien attribué en footer, jamais comme source de chiffres.
2. **Périmètre des données** — ✅ fait. 267 scrutins suivis (récents + recherche par thème sur tout l'historique AN), 10 thèmes. Refresh automatique quotidien (workflow GitHub Actions). **Affichage : 3 députés AN RN uniquement** — les sénateurs (Pla, Faucon-Méjean) sont exclus du site (filtre client `chambre === 'AN'`, quizz sans série sénat), le périmètre étant les législatives.
3. **Quizz par député RN** — ✅ fait. 4 séries : Falcon (12 q.), Rancoule (11 q.), Jordan (5 q.), Sénat référence (1 q.) — tous sujets mélangés ; chaque question = un vrai scrutin, triée par impact (vote identique à la majorité présidentielle d'abord) ; la réponse montre le vote réel + la position du bloc présidentiel + celle du groupe RN + le % global de l'élu.
4. **Annonce chiffrée en fin de quizz** — ✅ fait. Plus de compteur sur les cartes de séries ; à la fin du quizz, encadré « Tous sujets confondus : 45 % des votes des députés RN de l'Aude rejoignent la majorité présidentielle (239 votes) », avec le détail par député et le lien vers la page données.
5. **Page données (`donnees.html`)** — ✅ fait. Fiches (présence, barre de répartition, % bloc présidentiel), sujets vulgarisés (« En clair » + glossaire), tableau par thème des votes communs avec la majorité présidentielle + 3 piliers (services publics / peuple / biodiversité), activité, table de tous les scrutins.
6. **Habillage & légal** — ✅ charte (Fraunces/Inter, 5 couleurs), fondus entre pages. ⚠️ à faire avant campagne : remplacer le placeholder éditeur par nom + contact réel ; vérifier l'absence de pub ; préparer la désactivation du refresh la veille du scrutin (silence électoral).
7. **Déploiement** — ✅ GitHub Pages (main / root), sous-dossier `aude-au-parlement/`. Push via l'app GitHub (séquentiels).
8. **Recette** — ✅ tests locaux à chaque étape (rendu stub DOM : quizz 29/29, page données OK) + vérif live (HTTP 200 + marqueurs) après chaque push.

## Règles intangibles

- Aucun chiffre sans source primaire vérifiable (scrutin public).
- Pas d'injure ni de qualification pénale des personnes : on montre des votes, on laisse le lecteur conclure.
- Liens externes = attribution claire, onglet séparé.
- Silence électoral : couper le workflow de mise à jour la veille du scrutin à 00h00.
