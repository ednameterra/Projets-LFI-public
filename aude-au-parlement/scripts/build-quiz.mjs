// Génère data/quiz-data.js à partir de data/data.json.
// Chaque question référence un VRAI scrutin (uid) et un élu suivi (uid) ;
// la mise en situation est rédigée à la main, le vote réel est lu dans les données.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, '..');
const D = JSON.parse(readFileSync(join(root, 'data', 'data.json'), 'utf8'));

const FALCON = 'PA793246', RANCOULE = 'PA793254', JORDAN = 'PA840745', PLA = 'PA775268';

// situation = mise en situation (contexte Aude), rédigée à la main, factuelle.
// La question posée est toujours : « que vote <élu> ? » — la réponse vient des données.
const SERIES = [
  {
    id: 'sante', titre: 'Santé & soins dans l’Aude', accroche: 'Déserts médicaux, SDIS, parcours de soins à 100 %…',
    questions: [
      { scrutin: 'VTANR5L17V9237', elu: JORDAN, situation: 'Une proposition de loi veut créer un parcours de soins intégralement pris en charge par la sécurité sociale (le « 100 % soins ») pour les victimes de violences sexuelles. Le 29 octobre 2026, l’Assemblée vote l’article 1ᵉʳ. Que vote Édouard Jordan, député de la 1ʳᵉ circonscription de l’Aude ?' },
      { scrutin: 'VTANR5L17V1203', elu: FALCON, situation: 'Le 2 avril 2025, l’Assemblée vote l’ensemble d’un projet de loi portant diverses dispositions d’adaptation au droit de l’Union européenne en matière de santé. Que vote Frédéric Falcon ?' },
    ],
  },
  {
    id: 'prestations', titre: 'Prestations sociales & pouvoir d’achat', accroche: '« 100 % soins », aides, remboursements…',
    questions: [
      { scrutin: 'VTANR5L17V9238', elu: FALCON, situation: 'Le 29 octobre 2026, l’Assemblée vote l’article 2 d’une proposition de loi créant un parcours de soins intégralement pris en charge par la sécurité sociale (le « 100 % soins ») pour les victimes de violences sexuelles. Que vote Frédéric Falcon, député de la 2ᵉ circonscription ?' },
      { scrutin: 'VTANR5L17V9221', elu: FALCON, situation: 'Le même jour, le sous-amendement n° 61 de M. Bernhardt à l’article 1ᵉʳ de ce texte « 100 % soins » est soumis au vote. Que vote Frédéric Falcon ?' },
      { scrutin: 'VTANR5L17V9236', elu: FALCON, situation: 'Toujours le 29 octobre 2026, sur le même texte, le sous-amendement n° 90 de M. Bernhardt est soumis au vote. Que vote Frédéric Falcon ?' },
    ],
  },
  {
    id: 'agriculture', titre: 'Agriculture, vin & accords commerciaux', accroche: 'Mercosur, concurrence étrangère sur le vin de l’Aude…',
    questions: [
      { scrutin: 'VTANR5L17V456', elu: FALCON, situation: 'Les viticulteurs de l’Aude dénoncent la concurrence des vins sud-américains, et le Rassemblement national a fait campagne contre l’accord UE-Mercosur. Pourtant, le 26 novembre 2024, l’Assemblée se prononce sur la déclaration du Gouvernement relative aux négociations de cet accord. Que vote Frédéric Falcon, député de la 2ᵉ circonscription ?' },
      { scrutin: 'VTANR5L17V691', elu: JORDAN, situation: 'Le 30 janvier 2025, l’Assemblée vote une résolution européenne visant à refuser la ratification de l’accord commercial UE-Mercosur. Que vote Édouard Jordan ?' },
    ],
  },
  {
    id: 'ecole', titre: 'École & petites communes rurales', accroche: 'Regroupements d’écoles, fermetures de classes…',
    questions: [
      { scrutin: 'VTANR5L17V5435', elu: FALCON, situation: 'Faut-il instaurer un enseignement d’éducation à l’alimentation obligatoire à l’école ? Le 16 février 2026, l’Assemblée vote l’ensemble d’une proposition de loi d’expérimentation en ce sens. Que vote Frédéric Falcon ?' },
      { scrutin: 'VTANR5L17V6070', elu: RANCOULE, situation: 'Le 9 avril 2026, sur le même texte sur les regroupements scolaires en milieu rural, l’amendement n° 1 de M. Proença à l’article 1ᵉʳ est soumis au vote. Que vote Julien Rancoule ?' },
    ],
  },
  {
    id: 'travail', titre: 'Travail & assurance chômage', accroche: 'Réforme du chômage, transposition d’avenants…',
    questions: [
      { scrutin: 'VTANR5L17V7260', elu: JORDAN, situation: 'Le 2 juin 2026, l’Assemblée vote l’ensemble du projet de loi transposant l’avenant n° 3 au protocole d’accord du 10 novembre 2023 relatif à l’assurance chômage. Que vote Édouard Jordan ?' },
      { scrutin: 'VTANR5L17V6900', elu: RANCOULE, situation: 'Le 26 mai 2026, sur ce même texte sur l’assurance chômage, un amendement de suppression de l’article unique est soumis au vote. Que vote Julien Rancoule ?' },
      { scrutin: 'VTANR5L17V6901', elu: JORDAN, situation: 'Le même jour, l’amendement n° 1 de Mme Godard sur le même texte est soumis au vote. Que vote Édouard Jordan ?' },
      { scrutin: 'VTANR5L17V7260', elu: FALCON, situation: 'Le 2 juin 2026, même texte sur l’assurance chômage que la première question de cette série — mais cette fois, que vote Frédéric Falcon ?' },
    ],
  },
  {
    id: 'ecologie', titre: 'Énergie, climat & prix', accroche: 'Programmation énergie-climat, pouvoir d’achat énergétique…',
    questions: [
      { scrutin: 'VTANR5L17V2653', elu: RANCOULE, situation: 'Le 24 juin 2025, l’Assemblée vote l’ensemble d’une proposition de loi de programmation nationale pour l’énergie et le climat pour 2025-2035. Que vote Julien Rancoule ?' },
      { scrutin: 'VTANR5L17V2573', elu: RANCOULE, situation: 'Le 19 juin 2025, sur ce même texte de programmation énergie-climat, l’amendement n° 339 de Mme Trouvé à l’article 5 est soumis au vote. Que vote Julien Rancoule ?' },
      { scrutin: 'VTANR5L17V2627', elu: FALCON, situation: 'Le même jour, l’amendement n° 234 de Mme Stambach-Terrenoir après l’article 25 D du texte énergie-climat est soumis au vote. Que vote Frédéric Falcon ?' },
    ],
  },
  {
    id: 'securite', titre: 'Sécurité & justice', accroche: 'Justice des mineurs, crédits sécurité…',
    questions: [
      { scrutin: 'VTANR5L17V1624', elu: FALCON, situation: 'Le 13 mai 2025, l’Assemblée vote l’ensemble d’une proposition de loi visant à renforcer l’autorité de la justice à l’égard des mineurs délinquants et de leurs parents. Que vote Frédéric Falcon ?' },
      { scrutin: 'VTANR5L17V1623', elu: FALCON, situation: 'Le 13 mai 2025, avant le vote final sur la loi « mineurs délinquants », une motion de rejet préalable (déposée par Mathilde Panot) est soumise au vote. Que vote Frédéric Falcon ?' },
      { scrutin: 'VTANR5L17V804', elu: RANCOULE, situation: 'Le 13 février 2025, sur un texte voisin sur la justice des mineurs, l’amendement n° 44 de M. Terlier après l’article 10 est soumis au vote. Que vote Julien Rancoule ?' },
      { scrutin: '217-2026', elu: PLA, situation: 'Au Sénat, le 3 décembre 2026, dans le projet de loi de finances pour 2027, l’amendement n° II-423 rectifié du groupe socialiste sur les crédits de la mission « Sécurités » est soumis au vote. Que vote Sébastien Pla, sénateur de l’Aude ?' },
    ],
  },
  {
    id: 'revendications', titre: 'Services publics & pouvoir d’achat', accroche: 'audiovisuel public, loyers, prestations… ce que le RN dit défendre — et ses votes réels',
    questions: [
      { scrutin: 'VTANR5L17V451', elu: RANCOULE, situation: 'Le 20 novembre 2024, l’Assemblée adopte la loi organique réformant le financement de l’audiovisuel public (fin de la redevance audiovisuelle). Le RN se présente comme le défenseur du service public audiovisuel. Que vote Julien Rancoule ?' },
      { scrutin: 'VTANR5L17V446', elu: RANCOULE, situation: 'Sur ce même texte sur l’audiovisuel public, l’amendement de rédaction globale n° 5 de M. Boyard est soumis au vote. Que vote Julien Rancoule ?' },
      { scrutin: 'VTANR5L17V448', elu: FALCON, situation: 'Toujours le 20 novembre 2024, sur la réforme du financement de l’audiovisuel public, l’amendement n° 6 de M. Saintoul après l’article 1ᵉʳ est soumis au vote. Que vote Frédéric Falcon ?' },
      { scrutin: 'VTANR5L17V2262', elu: FALCON, situation: 'Le 5 juin 2025, l’Assemblée adopte une proposition de loi expérimentant l’encadrement des loyers dans les outre-mer. Le RN se dit défenseur des locataires et du pouvoir d’achat. Que vote Frédéric Falcon ?' },
    ],
  },
  {
    questions: [
      { scrutin: 'VTANR5L17V1607', elu: RANCOULE, situation: 'Rancoule fait de la lutte contre les déserts médicaux un axe de son action à Quillan et Carcassonne. Le 7 mai 2025, l’Assemblée vote l’ensemble de la loi « Garot » contre les déserts médicaux (adoptée 99 voix contre 9). Que vote-t-il ?' },
      { scrutin: 'VTANR5L17V1605', elu: RANCOULE, situation: 'Le 7 mai 2025, l’article 3 de cette même loi Garot propose de réguler l’installation des médecins pour les flécher vers les zones sous-dotées. Que vote Rancoule sur cet article ?' },
      { scrutin: 'VTANR5L17V1607', elu: FALCON, situation: 'Falcon a aussi fait campagne contre les déserts médicaux de la 2ᵉ circonscription (Narbonne). Le 7 mai 2025, vote final sur la loi Garot. Que vote-t-il ?' },
      { scrutin: 'VTANR5L17V456', elu: RANCOULE, situation: 'Rancoule dénonce publiquement l’accord UE-Mercosur (« on sacrifierait l’agriculture française au bénéfice de l’industrie allemande »). Pourtant, le 26 novembre 2024, l’Assemblée se prononce sur la déclaration du Gouvernement relative aux négociations en cours. Que vote-t-il ?' },
      { scrutin: 'VTANR5L17V844', elu: RANCOULE, situation: 'Le 19 février 2025, l’Assemblée vote l’ensemble du projet de loi d’orientation pour la souveraineté alimentaire et agricole. Que vote Rancoule ?' },
      { scrutin: 'VTANR5L17V8427', elu: RANCOULE, situation: 'Le 20 juillet 2026, l’Assemblée vote l’ensemble de la « loi d’urgence pour la protection et la souveraineté agricole », qui réautorise notamment l’acétamipride. Que vote Rancoule ?' },
      { scrutin: 'VTANR5L17V8427', elu: JORDAN, situation: 'Même texte, le 20 juillet 2026 : la loi d’urgence agricole et l’acétamipride. Jordan siège depuis avril 2026. Que vote-t-il ?' },
      { scrutin: 'VTANR5L17V918', elu: FALCON, situation: 'Falcon défend activement le vignoble narbonnais menacé par les vignes abandonnées. Le 6 mars 2025, l’Assemblée vote l’ensemble d’une loi instaurant des réponses adaptées aux vignes non cultivées. Que vote-t-il ?' },
      { scrutin: 'VTANR5L17V6528', elu: RANCOULE, situation: 'La 3ᵉ circonscription abrite des parcs éoliens et des projets solaires. Le 12 mai 2026, l’Assemblée vote l’article 1ᵉʳ d’une loi visant à accélérer le développement des énergies renouvelables. Que vote Rancoule ?' },
      { scrutin: 'VTANR5L17V8280', elu: JORDAN, situation: 'Le 15 juillet 2026, l’Assemblée vote en lecture définitive la loi relative au droit à l’aide à mourir. Que vote Jordan ?' },
      { scrutin: 'VTANR5L17V10315', elu: JORDAN, situation: 'Le 3 décembre 2026, l’Assemblée vote l’ensemble d’une proposition de loi visant à garantir l’accès à un panier alimentaire à prix coûtant — Jordan y a déposé ses propres amendements. Que vote-t-il sur l’ensemble ?' },
      { scrutin: 'VTANR5L17V10291', elu: JORDAN, situation: 'Le 3 décembre 2026, sur le texte du panier alimentaire à prix coûtant, son propre amendement n° 3 est soumis au vote. Que vote Jordan ?' },
    ],
  },
  {
    id: 'collectivites', titre: 'Collectivités & territoires', accroche: 'Millefeuille territorial, moyens des communes…',
    questions: [
      { scrutin: 'VTANR5L17V9201', elu: JORDAN, situation: 'Le 29 octobre 2026, l’Assemblée vote l’article 1ᵉʳ d’une proposition de loi rétablissant le droit commun de la prescription acquisitive dans certaines collectivités d’outre-mer. Que vote Édouard Jordan ?' },
      { scrutin: 'VTANR5L17V6041', elu: RANCOULE, situation: 'Le même jour, l’amendement de suppression de l’article 3 de ce texte sur la collectivité unique est soumis au vote. Que vote Julien Rancoule ?' },
    ],
  },
];

// --- contexte chiffré sourcé (INSEE / France Travail, T3 2025) pour donner du corps aux conséquences ---
const CONTEXTE = {
  'VTANR5L17V7260': 'Contexte : 7,3 % de chômage en France, mais 10,5 % dans l’Aude (11,6 % à Narbonne, 9,9 % à Carcassonne-Limoux) — INSEE, T3 2025. Seuil de pauvreté : environ 1 337 €/mois pour une personne seule (60 % du niveau de vie médian, INSEE).',
  'VTANR5L17V6900': 'Contexte : 7,3 % de chômage en France, 10,5 % dans l’Aude — INSEE, T3 2025. Seuil de pauvreté : ~1 337 €/mois (INSEE).',
  'VTANR5L17V6901': 'Contexte : 7,3 % de chômage en France, 10,5 % dans l’Aude — INSEE, T3 2025. Seuil de pauvreté : ~1 337 €/mois (INSEE).',
  'VTANR5L17V9237': 'Contexte : seuil de pauvreté ~1 337 €/mois pour une personne seule (INSEE) ; 10,5 % de chômage dans l’Aude (INSEE, T3 2025).',
  'VTANR5L17V9238': 'Contexte : seuil de pauvreté ~1 337 €/mois (INSEE) ; 10,5 % de chômage dans l’Aude (INSEE, T3 2025).',
  'VTANR5L17V9221': 'Contexte : seuil de pauvreté ~1 337 €/mois (INSEE) ; 10,5 % de chômage dans l’Aude (INSEE, T3 2025).',
  'VTANR5L17V9236': 'Contexte : seuil de pauvreté ~1 337 €/mois (INSEE) ; 10,5 % de chômage dans l’Aude (INSEE, T3 2025).',
  'VTANR5L17V10315': 'Contexte : seuil de pauvreté ~1 337 €/mois pour une personne seule (INSEE) ; 10,5 % de chômage dans l’Aude, 11,6 % à Narbonne (INSEE, T3 2025).',
  'VTANR5L17V10291': 'Contexte : seuil de pauvreté ~1 337 €/mois (INSEE) ; 10,5 % de chômage dans l’Aude (INSEE, T3 2025).',
};
for (const serie of SERIES) for (const q of serie.questions) q.contexte = CONTEXTE[q.scrutin] || null;

// --- règle éditoriale : on ne garde que les votes CONTRE le social, le travail, les services publics, l'écologie, la santé ---
// (les votes alignés avec les postures RN — agriculture, sécurité, vignes, alimentation, climat voté POUR — sont retirés)
const RETirer = new Set([
  'VTANR5L17V8280|PA840745',  // aide à mourir — posture RN
  'VTANR5L17V9201|PA840745',  // prescription acquisitive OM — hors piliers
  'VTANR5L17V10291|PA840745', // son propre amendement panier alimentaire (vote POUR le social)
  'VTANR5L17V5435|PA793246',  // éducation à l'alimentation — vote POUR pro-santé
  'VTANR5L17V1624|PA793246',  // mineurs délinquants ensemble — posture sécurité RN
  'VTANR5L17V1623|PA793246',  // motion de rejet préalable mineurs — idem
  'VTANR5L17V2262|PA793246',  // encadrement des loyers outre-mer — vote POUR pro-social
  'VTANR5L17V918|PA793246',   // vignes non cultivées — posture agriculture RN
  'VTANR5L17V9221|PA793246',  // sous-amendement 100 % soins — vote POUR pro-social
  'VTANR5L17V9236|PA793246',  // idem
  'VTANR5L17V844|PA793254',   // souveraineté alimentaire ensemble — vote POUR pro-agriculture
  'VTANR5L17V2653|PA793254',  // programmation énergie-climat ensemble — vote POUR pro-écologie
  'VTANR5L17V804|PA793254',   // amendement Terlier mineurs — sécurité, hors piliers
]);
for (const serie of SERIES) serie.questions = serie.questions.filter(q => !RETirer.has(q.scrutin + '|' + q.elu));
console.log('   après règle éditoriale : ' + SERIES.reduce((n, x) => n + x.questions.length, 0) + ' questions conservées');

// --- validation : chaque question doit référencer un scrutin et un élu existants ---
const scrutinsByUid = new Map(D.scrutins.map(s => [s.uid, s]));
const elusByUid = new Map(D.elus.map(e => [e.uid, e]));
const BLOC_AN = ['EPR', 'DEM', 'HOR', 'LIOT'], BLOC_SN = ['LREMP', 'RDSEP', 'UCI'];
function positionBloc(s) {
  let p = 0, c = 0;
  const bloc = s.chambre === 'AN' ? BLOC_AN : BLOC_SN;
  for (const g of (s.groupes || [])) if (bloc.includes(g.label)) { p += g.pour || 0; c += g.contre || 0; }
  return p > c ? 'pour' : c > p ? 'contre' : null;
}
function positionGroupe(s, e) {
  const g = (s.groupes || []).find(x => x.label === e.groupe) || (s.groupes || []).find(x => x.label && e.groupe.includes(x.label));
  return g ? g.positionMajoritaire : null;
}
// impact = force de l'incohérence pointée : vote identique à la majorité présidentielle,
// dissidence vs son propre groupe, ou absence sur un scrutin adopté.
function impact(q) {
  const s = scrutinsByUid.get(q.scrutin), e = elusByUid.get(q.elu);
  if (!s || !e) return -1;
  const v = (s.votes && s.votes[q.elu]) || 'absent';
  let score = 0;
  const bPos = positionBloc(s);
  if ((v === 'pour' || v === 'contre') && bPos && v === bPos) score += 3;      // vote AVEC la majorité présidentielle
  const gPos = positionGroupe(s, e);
  if ((v === 'pour' || v === 'contre') && gPos && v !== gPos) score += 2;      // dissidence vs propre groupe
  if (v === 'absent' || v === 'abstention') score += 1;                        // absent/abstention
  return score;
}
let warnings = 0;
for (const serie of SERIES) {
  for (const q of serie.questions) {
    const s = scrutinsByUid.get(q.scrutin);
    const e = elusByUid.get(q.elu);
    if (!s) { console.error('SCrutin introuvable:', q.scrutin); warnings++; continue; }
    if (!e) { console.error('Élu introuvable:', q.elu); warnings++; continue; }
    if (!(s.votes && s.votes[q.elu])) console.warn('  note: pas de vote enregistré pour', e.nom, 'sur', q.scrutin, '(réponse = ABSENT)');
  }
  // les questions les plus révélatrices d'abord (tri stable : égalité = ordre d'origine)
  serie.questions.sort((a, b) => impact(b) - impact(a));
}

// --- étayage : pour les scrutins sur amendement, récupérer l’exposé sommaire de l’amendement ---
async function detailAmendement(uid) {
  const s = scrutinsByUid.get(uid);
  if (!s) return null;
  const m = (s.objet || '').match(/amendement[s]?(?: de rédaction globale)? n°\s*(\d+)/i);
  if (!m) return null;
  const num = m[1];
  try {
    const r = await fetch('https://parlement.tricoteuses.fr/amendements/json?scrutinRefUid=' + uid + '&perPage=200&page=1');
    const j = await r.json();
    const rows = j.data || [];
    const row = rows.find(a => String(a.numeroLong || '').startsWith(num)) || rows.find(a => String(a.numeroLong || '').includes(num));
    if (!row) return null;
    const txt = (row.exposeSommaire || row.dispositif || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
    return txt ? txt.slice(0, 450) : null;
  } catch { return null; }
}
for (const serie of SERIES) for (const q of serie.questions) {
  q.detail = await detailAmendement(q.scrutin);
  if (q.detail) console.log('   détail ajouté pour ' + q.scrutin + ' : ' + q.detail.slice(0, 60) + '…');
  await new Promise(r => setTimeout(r, 100));
}



// Regroupement par élu : une série par député RN (tous sujets mélangés) + une série Sénat (référence)
const PAR_ELU = {
  PA793246: { id: 'falcon', titre: 'Frédéric Falcon — RN, 2ᵉ circonscription', accroche: 'Tous sujets mélangés : ses votes réels, mis en regard de sa posture politique.' },
  PA793254: { id: 'rancoule', titre: 'Julien Rancoule — RN, 3ᵉ circonscription', accroche: 'Sapeur-pompier volontaire, défenseur affiché des territoires et des services publics : tous ses votes, sujets mélangés.' },
  PA840745: { id: 'jordan', titre: 'Édouard Jordan — RN, 1ʳᵉ circonscription', accroche: 'Tous sujets mélangés : ses votes réels, mis en regard de sa posture politique.' },
};
const SENAT = { id: 'senat', titre: 'Sénat — Pla & Faucon-Méjean (référence)', accroche: 'Les sénateurs de l’Aude, pour comparer.' };
const groupes = new Map();
for (const serie of SERIES) for (const q of serie.questions) {
  const e = elusByUid.get(q.elu);
  if (!e || e.chambre !== 'AN') continue; // sénateurs exclus du quizz
  const meta = PAR_ELU[q.elu];
  if (!meta) continue;
  if (!groupes.has(meta.id)) groupes.set(meta.id, { ...meta, questions: [] });
  groupes.get(meta.id).questions.push(q);
}
const seriesParElu = [...groupes.values()].map(g => ({
  ...g,
  questions: g.questions
    .sort((a, b) => impact(b) - impact(a))
    .map(q => ({ scrutin: q.scrutin, elu: q.elu, situation: q.situation, impact: impact(q), detail: q.detail || null, contexte: q.contexte || null })),
}));
const out = { generatedAt: D.generatedAt, series: seriesParElu };

mkdirSync(join(root, 'data'), { recursive: true });
writeFileSync(join(root, 'data', 'quiz-data.js'), 'window.QUIZ = ' + JSON.stringify(out) + ';\n');
const total = out.series.reduce((n, s) => n + s.questions.length, 0);
console.log(`quiz-data.js écrit : ${out.series.length} séries (par élu), ${total} questions, ${warnings} avertissements`);
for (const s of out.series) console.log('  ' + s.id + ' : ' + s.questions.map(q => q.impact).join(','));
