// Construit data/dossiers.js : { scrutinUid: { dossierTitre, acteTitre } }
// à partir des listes de scrutins (uid + refs) et des dossiers/actes législatifs officiels.
// Usage : node scripts/fetch-dossiers.mjs
import { writeFileSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
const __dirname = dirname(fileURLToPath(import.meta.url));
const OUT = join(__dirname, '..', 'data');
mkdirSync(OUT, { recursive: true });
const BASE = 'https://parlement.tricoteuses.fr';

async function get(path, tries = 4) {
  for (let i = 0; i < tries; i++) {
    const res = await fetch(BASE + path, { headers: { 'User-Agent': 'aude-transparence/0.1 (projet citoyen)' } });
    if (res.status === 429 || res.status >= 500) { await new Promise(r => setTimeout(r, 800 * (i + 1))); continue; }
    if (!res.ok) throw new Error(path + ' -> HTTP ' + res.status);
    return res.json();
  }
  throw new Error(path + ' échec');
}
async function getAll(path, perPage = 500) {
  const all = []; const seen = new Set(); let pageSize = perPage;
  for (let page = 1; page <= 60; page++) {
    const sep = path.includes('?') ? '&' : '?';
    const j = await get(path + sep + 'perPage=' + perPage + '&page=' + page);
    const rows = j.data || [];
    if (page === 1 && rows.length > 0) pageSize = rows.length;
    for (const r of rows) { if (!seen.has(r.uid)) { seen.add(r.uid); all.push(r); } }
    if (rows.length === 0 || (rows.length < pageSize && page > 1)) break;
    await new Promise(r => setTimeout(r, 100));
  }
  return all;
}
async function pool(items, worker, concurrency = 8) {
  const results = []; let i = 0;
  await Promise.all(Array.from({ length: concurrency }, async () => { while (i < items.length) results.push(await worker(items[i++])); }));
  return results;
}

console.log('1/3 — scrutins AN + Sénat (liste complète)...');
const scrutins = [...await getAll('/scrutins/json?chambre=AN'), ...await getAll('/scrutins/json?chambre=SN')];
console.log('   ' + scrutins.length + ' scrutins');

console.log('2/3 — titres des dossiers législatifs...');
const dossierUids = [...new Set(scrutins.map(s => s.dossierRefUid).filter(Boolean))];
const dossierTitre = Object.fromEntries((await pool(dossierUids, async uid => {
  try { const j = await get('/dossiers/json?uid=' + uid); const o = (j.data && j.data[0]) || null; return [uid, o ? (o.titre || '') : '']; }
  catch { return [uid, '']; }
}, 8)));

console.log('3/3 — écriture de data/dossiers.js...');
const tracked = new Set(JSON.parse((await import('node:fs')).readFileSync(join(OUT, 'data.json'), 'utf8')).scrutins.map(x => x.uid));
const map = {};
for (const s of scrutins) if (tracked.has(s.uid)) map[s.uid] = { dossier: dossierTitre[s.dossierRefUid] || '' };
writeFileSync(join(OUT, 'dossiers.js'), 'window.DOSSIERS = ' + JSON.stringify(map) + ';\n');
console.log('OK — ' + Object.keys(map).length + ' entrées, ' + dossierUids.filter(u => dossierTitre[u]).length + ' dossiers titrés');
