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
const NB_SCRUTINS_AN = 40;
const NB_SCRUTINS_SN = 20;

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
  return [uid, o ? (o.libelle || o.libelleAbrev || uid) : uid];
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

console.log('4/6 — votes individuels + positions des groupes...');
const audeUids = new Set(elus.map(e => e.uid));
const scrutinsOut = [];
await pool(scrutins, async s => {
  const [gv, votes] = await Promise.all([
    getAll('/groupesVotants/json?scrutinRefUid=' + s.uid),
    getAll('/votes/json?scrutinRefUid=' + s.uid),
  ]);
  scrutinsOut.push({
    uid: s.uid, chambre: s.chambre, date: s.dateScrutin, numero: s.numero,
    objet: s.objet || s.titre, code: s.code, libelle: s.libelle, demandeur: s.demandeur,
    groupes: gv.map(g => ({ organeRefUid: g.organeRefUid, positionMajoritaire: g.positionMajoritaire, pour: g.pour, contre: g.contre, abstentions: g.abstentions, nonVotants: g.nonVotants })),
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
writeFileSync(join(OUT, 'data.js'), 'window.AUDE_DATA = ' + JSON.stringify(payload) + ';\n');
console.log('OK — data générées (' + scrutinsOut.length + ' scrutins, ' + elus.length + ' élus, activité incluse)');
