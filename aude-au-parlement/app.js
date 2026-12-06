// Rendu de la page à partir de window.AUDE_DATA (généré par scripts/fetch-data.mjs)
const D = window.AUDE_DATA;
if (!D) { document.body.innerHTML = '<p style="padding:40px">Données introuvables. Lancez : <code>node scripts/fetch-data.mjs</code></p>'; throw new Error('AUDE_DATA manquant'); }

const $ = sel => document.querySelector(sel);
const fmtDate = iso => new Date(iso).toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit', year: 'numeric' });
let chambre = 'AN'; // focus députés par défaut (législatives)
const elusOf = () => chambre === 'all' ? D.elus : D.elus.filter(e => e.chambre === chambre);

$('#date-gen').textContent = fmtDate(D.generatedAt);
$('#sources').textContent = D.sources.join(' ; ');

function renderAll() {
  const elus = elusOf();
  renderConstats(elus);
  renderElus(elus);
  renderCartes(elus);
  renderStats(elus);
  renderActivite(elus);
  renderTable();
}

function renderConstats(elus) {
  const items = [];
  for (const e of elus) {
    const s = D.stats[e.uid] || {};
    const taux = s.scrutins ? Math.round(100 * s.participes / s.scrutins) : 0;
    items.push('<li><strong>' + e.prenom + ' ' + e.nom + '</strong> (' + e.groupe + ') : a voté à <strong>' + taux + ' %</strong> des ' + s.scrutins + ' derniers scrutins (' + s.absents + ' absences).</li>');
    if (s.dissidences > 0) items.push('<li><strong>' + e.nom + '</strong> : ' + s.dissidences + ' vote(s) contraire(s) à la position majoritaire de son propre groupe.</li>');
  }
  document.getElementById('constats').innerHTML = items.join('');
}

function renderElus(elus) {
  $('#elus-grid').innerHTML = elus.map(e => `
    <div class="carte">
      <h3>${e.prenom} ${e.nom}</h3>
      <div class="groupe">${e.groupe}</div>
      <div class="detail">${e.chambre === 'AN' ? `Député·e — ${e.circo}ᵉ circonscription de l'Aude` : 'Sénateur·rice de l\'Aude'}</div>
    </div>`).join('');
}

function carteSVG(e) {
  const s = D.stats[e.uid] || {};
  const a = (D.activite && D.activite[e.uid]) || { metriques: [] };
  const val = (m, p) => { const x = a.metriques.find(y => y.mesure === m && y.periode === p); return x ? x.valeur : '—'; };
  const taux = s.scrutins ? Math.round(100 * s.participes / s.scrutins) : 0;
  const titre = e.chambre === 'AN' ? `Député·e de l'Aude — ${e.circo}ᵉ circonscription` : "Sénateur·rice de l'Aude";
  const esc = t => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  return `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="750" viewBox="0 0 600 750">
  <rect width="600" height="750" rx="24" fill="#0f1420"/>
  <rect x="0" y="0" width="600" height="10" rx="5" fill="#4f7cff"/>
  <text x="40" y="70" fill="#9aa7bd" font-family="sans-serif" font-size="20">L'AUDE AU PARLEMENT</text>
  <text x="40" y="130" fill="#e8ecf4" font-family="sans-serif" font-size="40" font-weight="bold">${esc(e.prenom)} ${esc(e.nom)}</text>
  <text x="40" y="165" fill="#4f7cff" font-family="sans-serif" font-size="24" font-weight="600">${esc(e.groupe)}</text>
  <text x="40" y="195" fill="#9aa7bd" font-family="sans-serif" font-size="18">${esc(titre)}</text>
  <line x1="40" y1="230" x2="560" y2="230" stroke="#2a3550"/>
  <text x="40" y="285" fill="#9aa7bd" font-family="sans-serif" font-size="20">VOTÉ À</text>
  <text x="40" y="345" fill="#e8ecf4" font-family="sans-serif" font-size="64" font-weight="bold">${taux} %</text>
  <text x="40" y="375" fill="#9aa7bd" font-family="sans-serif" font-size="16">des ${s.scrutins || 0} derniers scrutins (${s.absents || 0} absences)</text>
  <text x="40" y="435" fill="#9aa7bd" font-family="sans-serif" font-size="20">AMENDEMENTS DÉPOSÉS</text>
  <text x="40" y="480" fill="#e8ecf4" font-family="sans-serif" font-size="40" font-weight="bold">${val('amendements', 'LEGISLATURE')}</text>
  <text x="320" y="435" fill="#9aa7bd" font-family="sans-serif" font-size="20">QUESTIONS ÉCRITES</text>
  <text x="320" y="480" fill="#e8ecf4" font-family="sans-serif" font-size="40" font-weight="bold">${val('questions-ecrites', 'LEGISLATURE')}</text>
  <text x="40" y="535" fill="#9aa7bd" font-family="sans-serif" font-size="20">DISSIDENCES CONSTATÉES</text>
  <text x="40" y="575" fill="#e6b93f" font-family="sans-serif" font-size="40" font-weight="bold">${s.dissidences || 0}</text>
  <text x="40" y="615" fill="#9aa7bd" font-family="sans-serif" font-size="15">Faits publics et vérifiables — sources : Assemblée nationale / Sénat (ODbL)</text>
  <text x="40" y="640" fill="#9aa7bd" font-family="sans-serif" font-size="15">Données du ${fmtDate(D.generatedAt)}</text>
  <text x="40" y="700" fill="#4f7cff" font-family="sans-serif" font-size="18" font-weight="bold">ednameterra.github.io/aude-au-parlement</text>
</svg>`;
}

function telechargerCarte(e, btn) {
  const svg = carteSVG(e);
  const blob = new Blob([svg], { type: 'image/svg+xml' });
  const url = URL.createObjectURL(blob);
  const img = new Image();
  img.onload = () => {
    const canvas = document.createElement('canvas');
    canvas.width = 1200; canvas.height = 1500;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(img, 0, 0, 1200, 1500);
    const a = document.createElement('a');
    a.download = 'carte-' + e.nom.toLowerCase().replace(/[^a-z]+/g, '-') + '.png';
    a.href = canvas.toDataURL('image/png');
    a.click();
    URL.revokeObjectURL(url);
    btn.textContent = 'Carte téléchargée ✓';
    setTimeout(() => { btn.textContent = 'Télécharger la carte (PNG)'; }, 2000);
  };
  img.src = url;
}

function textePartage(e) {
  const s = D.stats[e.uid] || {};
  const taux = s.scrutins ? Math.round(100 * s.participes / s.scrutins) : 0;
  return 'Votes réels de ' + e.prenom + ' ' + e.nom + ', député·e de l\'Aude (' + e.groupe + ') : ' + taux + ' % de participation aux derniers scrutins, ' + (s.dissidences || 0) + ' dissidence(s) constatée(s). Faits publics, sources officielles : ' + location.href;
}

function renderCartes(elus) {
  const grid = $('#cartes-grid');
  grid.innerHTML = elus.map(e => `
    <div class="carte">
      <h3>${e.prenom} ${e.nom}</h3>
      <div class="groupe">${e.groupe}</div>
      <div class="carte-preview">${carteSVG(e)}</div>
      <div class="btns">
        <button class="btn" data-action="dl">Télécharger la carte (PNG)</button>
        <button class="btn" data-action="copy">Copier le texte de partage</button>
      </div>
    </div>`).join('');
  grid.querySelectorAll('.carte').forEach((card, i) => {
    const e = elus[i];
    card.querySelector('[data-action="dl"]').addEventListener('click', ev => telechargerCarte(e, ev.target));
    card.querySelector('[data-action="copy"]').addEventListener('click', ev => {
      navigator.clipboard.writeText(textePartage(e)).then(() => {
        ev.target.textContent = 'Texte copié ✓';
        setTimeout(() => { ev.target.textContent = 'Copier le texte de partage'; }, 2000);
      });
    });
  });
}

function renderStats(elus) {
  $('#stats-grid').innerHTML = elus.map(e => {
    const s = D.stats[e.uid] || { scrutins: 0, participes: 0, absents: 0, dissidences: 0 };
    const taux = s.scrutins ? Math.round(100 * s.participes / s.scrutins) : 0;
    return '<div class="carte"><h3>' + e.prenom + ' ' + e.nom + '</h3><div class="groupe">' + e.groupe + '</div><div class="detail">Participation : <span class="stat-num">' + taux + ' %</span> (' + s.participes + '/' + s.scrutins + ' votés, ' + s.absents + ' absent·e·s)<br>Dissidences : <span class="stat-num">' + s.dissidences + '</span></div></div>';
  }).join('');
}

const MESURES = [
  ['presence-commission', 'Présence en commission', 'LEGISLATURE'],
  ['questions-ecrites', 'Questions écrites', 'LEGISLATURE'],
  ['amendements', 'Amendements déposés', 'LEGISLATURE'],
  ['interventions', 'Interventions en séance', 'LEGISLATURE'],
  ['documents-publies', 'Documents publiés', 'LEGISLATURE'],
  ['questions-ecrites', 'Questions écrites (6 mois)', 'LAST_SIX_MONTHS'],
  ['amendements', 'Amendements (6 mois)', 'LAST_SIX_MONTHS'],
];
function renderActivite(elus) {
  $('#activite-grid').innerHTML = elus.map(e => {
    const a = (D.activite && D.activite[e.uid]) || { metriques: [], questions: { total: 0, recentes: [] } };
    const val = (m, p) => { const x = a.metriques.find(y => y.mesure === m && y.periode === p); return x ? x.valeur : '—'; };
    const rows = MESURES.map(([m, label, p]) => '<div class="ligne-stat"><span>' + label + '</span><span class="stat-num">' + val(m, p) + '</span></div>').join('');
    return '<div class="carte"><h3>' + e.prenom + ' ' + e.nom + '</h3><div class="groupe">' + e.groupe + '</div><div class="stats-lignes">' + rows + '</div></div>';
  }).join('');
  $('#questions-list').innerHTML = elus.map(e => {
    const a = (D.activite && D.activite[e.uid]) || { questions: { total: 0, recentes: [] } };
    if (!a.questions.recentes.length) return '';
    return '<div class="carte" style="grid-column:1/-1"><h3>' + e.prenom + ' ' + e.nom + ' — ' + a.questions.total + ' questions écrites au total</h3>' +
      a.questions.recentes.map(q => '<div class="question"><div class="q-head"><strong>QE n°' + q.numero + '</strong> · ' + fmtDate(q.dateDepot) + ' · rubrique : ' + (q.rubrique || '?') + (q.ministere ? ' · ' + q.ministere : '') + ' · <em>' + (q.statut || '') + '</em></div><div class="q-texte">' + q.texte + '…</div></div>').join('') +
      '</div>';
  }).join('');
}

const libelles = { pour: 'POUR', contre: 'CONTRE', abstention: 'ABSTENTION' };
function renderTable() {
  const elus = elusOf();
  const table = $('#table-scrutins');
  const dissUids = new Set();
  for (const e of D.elus) for (const u of (D.stats[e.uid] ? D.stats[e.uid].dissidencesUids || [] : [])) dissUids.add(e.uid + '|' + u);
  table.querySelector('thead').innerHTML = '<tr><th>Date</th><th>Scrutin</th><th>Résultat</th>' +
    elus.map(e => '<th>' + e.nom + '<br><span style="font-weight:400;color:var(--attenue)">' + (e.chambre === 'AN' ? 'AN' : 'Sénat') + ' · ' + e.groupe + '</span></th>').join('') + '</tr>';
  const liste = chambre === 'all' ? D.scrutins : D.scrutins.filter(s => s.chambre === chambre);
  table.querySelector('tbody').innerHTML = liste.map(s => {
    const resClass = s.code === 'adopté' ? 'resultat-adopte' : 'resultat-rejete';
    const cells = elus.map(e => {
      const v = s.votes[e.uid];
      if (!v) return '<td><span class="chip absent">ABSENT</span></td>';
      const key = v === 'pour' ? 'pour' : v === 'contre' ? 'contre' : 'abstention';
      const dis = dissUids.has(e.uid + '|' + s.uid) ? ' class="dissidence"' : '';
      return '<td' + dis + '><span class="chip ' + key + '">' + libelles[key] + '</span></td>';
    }).join('');
    return '<tr><td>' + fmtDate(s.date) + '</td><td class="objet"><strong>' + (s.chambre === 'SN' ? 'Sénat' : 'AN') + ' n°' + s.numero + '</strong> — ' + (s.objet || '') + '</td><td class="' + resClass + '">' + (s.code || '') + '</td>' + cells + '</tr>';
  }).join('');
}

document.querySelectorAll('.filtre').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.filtre').forEach(b => b.classList.remove('actif'));
    btn.classList.add('actif');
    chambre = btn.dataset.chambre;
    renderAll();
  });
});

renderAll();
