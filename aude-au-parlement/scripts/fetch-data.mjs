// Pipeline de données — "L'Aude au Parlement"
// Récupère les données publiques officielles (API Tricoteuses, licence ODbL-1.0)
// et génère data/data.js utilisé par la page statique (index.html).
// Usage : node scripts/fetch-data.mjs
import { writeFileSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const __dirname = dirname(fileURLToPath(import.meta.url));
const OUT = join(__dirname, '..', 'data');
mkdirSync(OUT, { recursive: true });

const BASE = 'https://parlement.tricoteuses.fr';
const DEPARTEMENT = 11; // Aude
const NB_SCRUTINS_AN = 150;
const NB_SCRUTINS_SN = 40;

async function get(path, tries = 4) {
  for (let i = 0; i < tries; i++) {
    const res = await fetch(BASE + path, { headers: { 'User-Agent': 'aude-transparence/0.1 (projet citoyen)' } });
    if (res.status === 429 || res.status >= 500) { await new Promise(r => setTimeout(r, 800 * (i + 1))); continue; }
    if (!res.ok) throw new Error(path + ' -> HTTP ' + res.status);
    return res.json();
  }
  throw new Error(path + ' -> échec après ' + tries + ' essais');
}

async function getAll(path, perPage = 500) {
  const all = []; const seen = new Set();
  let pageSize = perPage;
  for (let page = 1; page <= 300; page++) {
    const sep = path.includes('?') ? '&' : '?';
    const j = await get(path + sep + 'perPage=' + perPage + '&page=' + page);
    const rows = j.data || [];
    if (page === 1) pageSize = rows.length; // le serveur peut clamper perPage
    for (const r of rows) {
      const key = r.uid ?? r.id ?? null;
      if (key === null || !seen.has(key)) { if (key !== null) seen.add(key); all.push(r); }
    }
    if (rows.length === 0) break; // page vide = fin
    if (rows.length < pageSize && page > 1) break; // dernière page partielle
    await new Promise(r => setTimeout(r, 120));
  }
  return all;
}

async function pool(items, worker, concurrency = 8) {
  const results = []; let i = 0;
  await Promise.all(Array.from({ length: concurrency }, async () => {
    while (i < items.length) { const it = items[i++]; results.push(await worker(it)); }
  }));
  return results;
}

const THEMES = {
  'Agriculture & accords commerciaux': /mercosur|libre.?échange|accord commercial|fili[èe]re agricole|revenus agricoles|pac|élevage|agriculteurs|pesticides|phytosanitaire|traité de commerce/i,
  'Santé & médicaments': /médicament|remboursement|désert médical|hôpital|pharmaci|prix des soins|déremboursement/i,
  "Prestations & pouvoir d'achat": /prestation sociale|apl|aides sociales|rsa|allocation|minima sociaux|retraite|pouvoir d'achat|smic/i,
  'Collectivités & budgets': /collectivit|dotation|fonds de péréquation|fiscalité locale|budget de l'état|dette des collectivités/i,
  'Écologie & énergie': /climat|environnement|énergie|carburant|zfe|biodiversité|éolien|solaire|nucléaire/i,
  'Sécurité & immigration': /immigration|asile|sécurité|délinquance|police|gendarmerie|expulsion| clandestin/i,
  'Travail & emploi': /chômage|chômeurs|licenciement|code du travail|ordonnances/i,
  'Éducation': /école|lycée|université|enseignant|éducation nationale|carte scolaire/i,
};
const tagThemes = (s, dossierTitre) => Object.entries(THEMES).filter(([, re]) => re.test((s.objet || '') + ' ' + (s.titre || '') + ' ' + (dossierTitre || ''))).map(([t]) => t);

const isDep11 = m => [DEPARTEMENT, '11', '011'].includes(m.numDepartement) || m.departement === 'Aude';

console.log('1/6 — mandats actifs, élus de l\'Aude...');
const tousMandats = await getAll('/mandats/json?actif=true');
const mandatsDep11 = tousMandats.filter(m => m.typeOrgane === 'ASSEMBLEE' && m.actif === true && isDep11(m));
const mandatsSen11 = tousMandats.filter(m => m.typeOrgane === 'SENAT' && m.actif === true && isDep11(m));
const mandatRows = [...mandatsDep11, ...mandatsSen11];
console.log('   députés Aude: ' + mandatsDep11.length + ', sénateurs Aude: ' + mandatsSen11.length);

console.log('2/6 — fiches des élus + groupes parlementaires...');
const acteurUids = [...new Set(mandatRows.map(m => m.acteurRefUid))];
const acteurs = (await pool(acteurUids, async uid => {
  const j = await get('/acteurs/json?uid=' + uid);
  return (j.data && j.data[0]) || null;
}, 8)).filter(Boolean);
const gpUids = [...new Set(acteurs.map(a => a.groupeParlementaireUid).filter(Boolean))];
const groupeByUid = Object.fromEntries((await pool(gpUids, async uid => {
  const j = await get('/organes/json?uid=' + uid);
  const o = (j.data && j.data[0]) || null;
  return [uid, o ? (o.libelleAbrev || o.libelle || uid) : uid];
}, 8)));

const elus = [...new Map(mandatRows.map(m => {
  const a = acteurs.find(x => x.uid === m.acteurRefUid) || {};
  const gpUid = a.groupeParlementaireUid || null;
  const chambre = m.typeOrgane === 'ASSEMBLEE' ? 'AN' : 'SN';
  return [m.acteurRefUid + '|' + chambre, {
    uid: m.acteurRefUid,
    prenom: a.prenom, nom: a.nom,
    chambre, circo: m.numCirco || null,
    groupeUid: gpUid,
    groupe: (gpUid && groupeByUid[gpUid]) || 'Sans groupe',
  }];
})).values()];
console.log('   élus: ' + elus.map(e => e.prenom + ' ' + e.nom + ' (' + e.chambre + ', ' + e.groupe + ')').join(' | '));

console.log('3/6 — scrutins récents (AN + Sénat)...');
const scrutinsAN = (await getAll('/scrutins/json?chambre=AN')).sort((a, b) => b.dateScrutin.localeCompare(a.dateScrutin)).slice(0, NB_SCRUTINS_AN);
const scrutinsSN = (await getAll('/scrutins/json?chambre=SN')).sort((a, b) => b.dateScrutin.localeCompare(a.dateScrutin)).slice(0, NB_SCRUTINS_SN);
const scrutins = [...scrutinsAN, ...scrutinsSN];
console.log('   ' + scrutins.length + ' scrutins');

console.log("3b/6 — sujets clés (recherche par mot-clé dans tout l'historique AN)...");
const SUJETS = {
  'Agriculture & accords commerciaux': ['mercosur', 'agriculture', 'revenus agricoles', 'libre-échange', 'CETA'],
  'Santé & médicaments': ['santé', 'remboursement', 'hôpital', 'désert médical', 'médecine'],
  'Prestations sociales & retraites': ['sécurité sociale', 'retraites', 'prestations', "pouvoir d'achat", 'retraité'],
  'Travail & chômage': ['chômage', 'smic', 'licenciement', 'code du travail'],
  'École & éducation': ['école', 'lycée', 'université', 'enseignants', 'éducation nationale'],
  'Écologie & énergie': ['climat', 'énergie', 'environnement', 'biodiversité', 'carburant'],
  'Sécurité & immigration': ['délinquance', 'sécurité', 'immigration', 'asile', 'insécurité'],
  'Collectivités & territoires': ['collectivités', 'dotation', 'DGF', 'outre-mer', 'département'],
  'Services publics & audiovisuel': ['audiovisuel public', 'service public', 'privatisation', 'fonction publique', 'statut des fonctionnaires', 'hôpital public', 'La Poste', 'SNCF'],
  'Prix & pouvoir d’achat': ['loyer', 'précarité', 'aides sociales', 'revalorisation', 'pensions', 'alimentation', 'pouvoir d achat', 'prix'],
};
const sujetCleByUid = {};
const vus = new Set(scrutins.map(s => s.uid));
for (const [theme, keywords] of Object.entries(SUJETS)) {
  const trouves = [];
  for (const kw of keywords) {
    const j = await get('/scrutins/json?chambre=AN&search=' + encodeURIComponent(kw) + '&perPage=50&page=1');
    for (const r of (j.data || [])) { if (!vus.has(r.uid) && !sujetCleByUid[r.uid]) { sujetCleByUid[r.uid] = theme; trouves.push(r); vus.add(r.uid); } }
    if (trouves.length >= 8) break;
    await new Promise(r => setTimeout(r, 120));
  }
  scrutins.push(...trouves.slice(0, 8).sort((a, b) => b.dateScrutin.localeCompare(a.dateScrutin)));
  console.log('   ' + theme + ': ' + Math.min(trouves.length, 8) + ' scrutins');
}
console.log('   total scrutins suivis: ' + scrutins.length);

console.log('3c/6 — scrutins cibles explicites (posture vs votes des députés RN)...');
// uids de scrutins repérés manuellement (posture publique vs vote réel)
const CIBLES = [
  'VTANR5L17V1607', // 07/05/2025 — ensemble PPL Garot « lutter contre les déserts médicaux »
  'VTANR5L17V1605', // 07/05/2025 — article 3 (régulation de l'installation des médecins)
  'VTANR5L17V844',  // 19/02/2025 — ensemble PJL souveraineté alimentaire et agricole
  'VTANR5L17V8427', // 20/07/2026 — ensemble loi d'urgence agricole
  'VTANR5L17V6528', // 12/05/2026 — article 1er PPL accélérer les énergies renouvelables
  'VTANR5L17V6530', // 12/05/2026 — article 2 PPL EnR
  'VTANR5L17V8280', // 15/07/2026 — ensemble PPL aide à mourir (lecture définitive)
  'VTANR5L17V918',  // 06/03/2025 — ensemble PPL vignes non cultivées
  'VTANR5L17V10315', // 03/12/2026 — ensemble PPL panier alimentaire à prix coûtant
  'VTANR5L17V10291', // 03/12/2026 — amendement n° 3 de M. Jordan (panier alimentaire)
];
const CIBLES_THEMES = {
  'VTANR5L17V1607': 'Santé & médicaments', 'VTANR5L17V1605': 'Santé & médicaments',
  'VTANR5L17V844': 'Agriculture & accords commerciaux', 'VTANR5L17V8427': 'Agriculture & accords commerciaux',
  'VTANR5L17V6528': 'Écologie & énergie', 'VTANR5L17V6530': 'Écologie & énergie',
  'VTANR5L17V8280': 'Santé & médicaments', 'VTANR5L17V918': 'Agriculture & accords commerciaux',
  'VTANR5L17V10315': 'Prix & pouvoir d’achat', 'VTANR5L17V10291': 'Prix & pouvoir d’achat',
};
for (const uid of CIBLES) {
  if (vus.has(uid)) continue;
  try {
    const j = await get('/scrutins/' + uid);
    const row = Array.isArray(j.data) ? j.data[0] : ((j.data && j.data.uid) ? j.data : (j.uid ? j : null));
    if (row) {
      if (CIBLES_THEMES[uid]) sujetCleByUid[uid] = CIBLES_THEMES[uid];
      scrutins.push(row); vus.add(uid);
      console.log('   cible ' + uid + ' ajoutée (' + (row.dateScrutin || '').slice(0, 10) + ')');
    }
  } catch (e) { console.warn('   cible ' + uid + ' en échec: ' + e.message); }
  await new Promise(r => setTimeout(r, 120));
}


console.log('4/6 — votes individuels + positions des groupes...');
const audeUids = new Set(elus.map(e => e.uid));
const scrutinsOut = [];
// titres des dossiers législatifs (pour taguer les thèmes au-delà de l'objet de l'amendement)
const dossierUids = [...new Set(scrutins.map(s => s.dossierRefUid).filter(Boolean))];
const dossierTitre = Object.fromEntries((await pool(dossierUids, async uid => {
  try { const j = await get('/dossiers/json?uid=' + uid); const o = (j.data && j.data[0]) || null; return [uid, o ? (o.titre || '') : '']; }
  catch { return [uid, '']; }
}, 8)));
// libellés de tous les groupes impliqués (pour afficher les positions de chaque groupe)
const allGroupeUids = [...new Set((await getAll('/groupesVotants/json')).map(g => g.organeRefUid).filter(Boolean))];
const groupeLabel = Object.fromEntries((await pool(allGroupeUids, async uid => {
  const j = await get('/organes/json?uid=' + uid);
  const o = (j.data && j.data[0]) || null;
  return [uid, o ? (o.libelleAbrev || o.libelle || uid) : uid];
}, 8)));
await pool(scrutins, async s => {
  const [gv, votes] = await Promise.all([
    getAll('/groupesVotants/json?scrutinRefUid=' + s.uid),
    getAll('/votes/json?scrutinRefUid=' + s.uid),
  ]);
  scrutinsOut.push({
    uid: s.uid, chambre: s.chambre, date: s.dateScrutin, numero: s.numero,
    objet: s.objet || s.titre, code: s.code, libelle: s.libelle, demandeur: s.demandeur,
    themes: (sujetCleByUid[s.uid] ? [sujetCleByUid[s.uid]] : tagThemes(s, dossierTitre[s.dossierRefUid] || '')),
    groupes: gv.map(g => ({ organeRefUid: g.organeRefUid, label: groupeLabel[g.organeRefUid] || g.organeRefUid, positionMajoritaire: g.positionMajoritaire, pour: g.pour, contre: g.contre, abstentions: g.abstentions, nonVotants: g.nonVotants })),
    votes: Object.fromEntries(votes.filter(v => audeUids.has(v.acteurRefUid)).map(v => [v.acteurRefUid, v.positionVote])),
  });
  await new Promise(r => setTimeout(r, 80));
}, 6);
scrutinsOut.sort((a, b) => b.date.localeCompare(a.date));

console.log('5/6 — activité parlementaire (métriques, questions, amendements)...');
const activite = {};
await pool(elus, async e => {
  const [metriques, questions, amendements] = await Promise.all([
    getAll('/metriques/json?objectUid=' + e.uid),
    getAll('/questions/json?acteurRefUid=' + e.uid),
    getAll('/amendements/json?acteurRefUid=' + e.uid),
  ]);
  const minUids = [...new Set(questions.slice(0, 8).map(q => q.minIntRefUid).filter(Boolean))];
  const minByUid = Object.fromEntries((await pool(minUids, async uid => {
    const j = await get('/organes/json?uid=' + uid);
    const o = (j.data && j.data[0]) || null;
    return [uid, o ? (o.libelle || uid) : uid];
  }, 6)));
  questions.sort((a, b) => (b.dateDepot || '').localeCompare(a.dateDepot || ''));
  activite[e.uid] = {
    metriques: metriques.map(m => ({ mesure: m.mesure, periode: m.periode, valeur: m.valeur, chambre: m.chambre })),
    questions: {
      total: questions.length,
      recentes: questions.slice(0, 8).map(q => ({
        numero: q.numero, rubrique: q.rubrique, dateDepot: q.dateDepot,
        statut: q.libelleCloture || q.codeCloture,
        ministere: (q.minIntRefUid && minByUid[q.minIntRefUid]) || null,
        texte: (q.texteQuestion || '').replace(/\s+/g, ' ').slice(0, 280),
      })),
    },
    amendements: { total: amendements.length },
  };
  await new Promise(r => setTimeout(r, 80));
}, 4);

console.log('6/6 — stats par élu (participation, dissidences)...');
const stats = {};
for (const e of elus) {
  let participes = 0, absents = 0; const dissUids = [];
  for (const s of scrutinsOut) {
    const v = s.votes[e.uid];
    if (!v) { absents++; continue; }
    if (v === 'pour' || v === 'contre') {
      participes++;
      const gp = s.groupes.find(g => g.organeRefUid === e.groupeUid);
      if (gp && ['pour', 'contre'].includes(gp.positionMajoritaire) && v !== gp.positionMajoritaire) dissUids.push(s.uid);
    }
  }
  stats[e.uid] = { scrutins: scrutinsOut.length, participes, absents, dissidences: dissUids.length, dissidencesUids: dissUids };
}

const payload = {
  generatedAt: new Date().toISOString(),
  departement: DEPARTEMENT,
  sources: ['API Tricoteuses (parlement.tricoteuses.fr) — données officielles Assemblée nationale & Sénat, licence ODbL-1.0'],
  elus, scrutins: scrutinsOut, stats, activite,
};
writeFileSync(join(OUT, 'data.json'), JSON.stringify(payload, null, 1));
const { scrutins: scrutinsAll, ...meta } = payload;
const parts = []; let cur = [], size = 0;
for (const sc of scrutinsAll) {
  const piece = JSON.stringify(sc);
  if (size + piece.length > 24000 && cur.length) { parts.push(cur); cur = []; size = 0; }
  cur.push(sc); size += piece.length;
}
if (cur.length) parts.push(cur);
parts.forEach((p, i) => {
  writeFileSync(join(OUT, 'data-part-' + String(i).padStart(2, '0') + '.js'), 'window.AUDE_DATA.scrutins.push(...' + JSON.stringify(p) + ');' + String.fromCharCode(10));
});
writeFileSync(join(OUT, 'data.js'), 'window.AUDE_DATA = ' + JSON.stringify({ ...meta, scrutins: [], parts: parts.length }) + ';' + String.fromCharCode(10));
console.log('   parts: ' + parts.length);
console.log('OK — data générées (' + scrutinsOut.length + ' scrutins, ' + elus.length + ' élus, activité incluse)');
