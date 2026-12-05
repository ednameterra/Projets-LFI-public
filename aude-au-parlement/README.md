# L'Aude au Parlement

Page statique qui affiche les **votes et l'activité réels** des élus du département
de l'Aude (11) à l'Assemblée nationale et au Sénat, à partir des données publiques
officielles. Pensé pour les scrutins présidentielle et législatives (niveau national).

## Lancer

1. Rafraîchir les données : `node scripts/fetch-data.mjs` (génère `data/data.js`)
2. Ouvrir `index.html` dans un navigateur (aucun serveur requis)

## Ce que la page affiche

- Constats factuels auto-générés (participation, dissidences)
- Fiches des élus de l'Aude (députés + sénateurs, groupe, circonscription)
- Participation & dissidences sur les 60 derniers scrutins (AN + Sénat, filtres par chambre)
- Activité parlementaire officielle par élu : présence en commission, questions
  écrites/orales, amendements, interventions, documents publiés (législature et 6 mois)
- Questions écrites récentes (rubrique, ministère, statut, extrait)
- Table des 60 derniers scrutins avec le vote de chaque élu (POUR/CONTRE/ABSTENTION/ABSENT)

## Sources & licence

- API Tricoteuses (`https://parlement.tricoteuses.fr`) : données officielles de
  l'Assemblée nationale et du Sénat, licence **ODbL-1.0** (citer la source).
- Votes publics et nominatifs (décompte nominatif).

## Cadrage légal / éthique

- L'outil montre des **faits vérifiables** uniquement (votes, métriques officielles,
  questions publiées). Aucun jugement sur les personnes : en droit français, les
  qualifications outrageantes peuvent constituer diffamation/injure.
- Ne jamais intégrer de données personnelles de militants/sympathisants
  (opinions politiques = données sensibles, RGPD art. 9, contrôle CNIL).
- Respecter le code électoral (transparence des financements, pas de publicité
  politique payante en ligne en période électorale).

## Évolutions prévues

- Alertes par thème (écologie, pouvoir d'achat, santé…) par email/RSS
- Historique complet des scrutins (au-delà des 60 derniers)
- Comparatif des positions des groupes sur les grands textes
- Mise en page imprimable / carte à partager pour les militants
