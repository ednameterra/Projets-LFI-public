// Rendu de la page à partir de window.AUDE_DATA (généré par scripts/fetch-data.mjs)
const D = window.AUDE_DATA;
if (!D) { document.body.innerHTML = '<p style="padding:40px">Données introuvables. Lancez : <code>node scripts/fetch-data.mjs</code></p>'; throw new Error('AUDE_DATA manquant'); }

const $ = sel => document.querySelector(sel);
const fmtDate = iso => new Date(iso).toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit', year: 'numeric' });
let chambre = 'AN';
const elusOf = () => D.elus.filter(e => e.chambre === 'AN'); // site centré députés (législatives) : sénateurs exclus

$('#date-gen').textContent = fmtDate(D.generatedAt);
$('#sources').textContent = D.sources.join(' ; ');

// --- Vulgarisation (uniquement à partir des textes officiels) ---
const GLOSSAIRE = {
  'Agriculture & accords commerciaux': "Accords de libre-échange (Mercosur, CETA…) : l'UE supprime ou réduit les droits de douane avec ces pays. Pour les agriculteurs de l'Aude, ça veut dire plus de concurrence étrangère sur la viande, les céréales, le vin…",
  'Santé & médicaments': "Ce qui décide si un soin ou un médicament est remboursé, à quel prix, et combien de médecins il reste près de chez vous (déserts médicaux).",
  'Prestations sociales & retraites': "Le montant des retraites et des aides (APL, RSA…) que touchent les habitants : qui y a droit, combien, et est-ce que ça suivra l'inflation.",
  'Travail & chômage': "Les règles du travail : salaire minimum (SMIC), indemnités chômage, facilité ou non à licencier.",
  'École & éducation': "L'école et l'université : effectifs dans les classes, recrutement des enseignants, contenu des programmes.",
  'Écologie & énergie': "Le prix de l'essence et de l'électricité, la transition énergétique (nucléaire, solaire, éolien) et la protection de la nature.",
  'Sécurité & immigration': "Les moyens de la police et de la justice, les règles sur l'immigration et le droit d'asile.",
  'Services publics & audiovisuel': "Ce qui décide si la radio/TV publiques, La Poste, la SNCF, les hôpitaux restent des services publics (accessibles à tous, financés par l’impôt) ou deviennent des entreprises privées comme les autres.",
  'Prix & pouvoir d’achat': "Les décisions qui font monter ou baisser les factures (énergie, essence, loyers, alimentation) et les salaires (SMIC) : qui bloque les prix, qui taxe les superprofits, qui augmente quoi.",
  'Collectivités & territoires': "L'argent des communes, du département et de la région : quelles dotations de l'État, quels impôts locaux, pour quelles dépenses (écoles, routes, RSA…).",
};
function enClair(s) {
  const txt = (s.objet || '') + ' ' + (s.titre || '');
  const m = txt.match(/visant à ([^,.]{10,220})/i);
  let base = m ? m[1].trim() : (s.objet || '').replace(/^(l'|le |la |les |sur |à )/i, '').slice(0, 200);
  base = base.replace(/portant|visant à|tendant à/gi, ' ').replace(/\s+/g, ' ').trim();
  base = base.charAt(0).toUpperCase() + base.slice(1);
  const d = window.DOSSIERS && window.DOSSIERS[s.uid];
  base += (d && d.dossier) ? ' (loi « ' + d.dossier + ' »).' : '.';
  return 'Ce vote porte sur : ' + base;
}

// --- importance d'un scrutin ---
function importance(s) {
  const txt = (s.objet || '') + ' ' + (s.titre || '');
  let score = 0;
  if (/l'ensemble (du|de la) (projet|proposition) de loi/i.test(txt)) score += 100;
  if (/motion de (rejet|renvoi)/i.test(txt)) score += 60;
  let pour = 0, contre = 0;
  for (const g of (s.groupes || [])) { pour += g.pour || 0; contre += g.contre || 0; }
  const votants = pour + contre;
  if (votants > 100) score += Math.round(50 * (1 - Math.abs(pour - contre) / votants));
  if ((s.themes || []).length) score += 30;
  return score;
}

// --- affinités de vote : on met en lumière la majorité présidentielle ---
const BLOC_PRESIDENTIEL = ['EPR', 'DEM', 'HOR', 'LIOT', 'LREMP', 'RDSEP', 'UCI'];
const ABREV_GROUPE = [[/rassemblement national/i, 'RN'], [/socialiste/i, 'SOC'], [/insoumis/i, 'LFI-NFP'], [/écologiste/i, 'ECOS'], [/droite républicaine/i, 'DR']];
function propreGroupe(e) {
  const g = (e.groupe || '').trim();
  if (/^[A-Z0-9-]{2,8}$/.test(g)) return g; // e.groupe est déjà un sigle (RN, SOCPO…)
  for (const [re, a] of ABREV_GROUPE) if (re.test(g)) return a;
  return null;
}
function blocPresLabel(e) { return e.chambre === 'AN' ? 'Renaissance (EPR) · MoDem (DEM) · Horizons (HOR) · Liot (LIOT)' : 'La République ensemble (LREMP) · RDSEP · Union centriste (UCI)'; }
function affinite(e) {
  const n = {}, match = {};
  for (const s of D.scrutins) {
    const v = s.votes[e.uid];
    if (v !== 'pour' && v !== 'contre') continue;
    for (const g of (s.groupes || [])) {
      const pos = g.positionMajoritaire;
      if (pos !== 'pour' && pos !== 'contre') continue;
      const L = g.label || g.organeRefUid;
      n[L] = (n[L] || 0) + 1;
      if (pos === v) match[L] = (match[L] || 0) + 1;
    }
  }
  const propre = propreGroupe(e);
  // on exclut le propre parti de l'élu et l'UDR (alliance affichée) : peu parlant
  const list = Object.entries(n)
    .map(([label, c]) => ({ label, pct: Math.round(100 * (match[label] || 0) / c), n: c }))
    .filter(x => x.n >= 5 && x.label !== propre && x.label !== 'UDR')
    .sort((x, y) => y.pct - x.pct || y.n - x.n)
    .slice(0, 6);
  let bn = 0, bm = 0;
  for (const [label, c] of Object.entries(n)) if (BLOC_PRESIDENTIEL.includes(label)) { bn += c; bm += (match[label] || 0); }
  return { list, blocPct: bn ? Math.round(100 * bm / bn) : null, blocN: bn };
}

// --- % de votes communs avec la majorité présidentielle, par thème ---
function positionBloc(s) {
  let p = 0, c = 0;
  for (const g of (s.groupes || [])) if (BLOC_PRESIDENTIEL.includes(g.label)) { p += g.pour || 0; c += g.contre || 0; }
  return p > c ? 'pour' : c > p ? 'contre' : null;
}
function blocPctSurThemes(e, themes) {
  let n = 0, m = 0;
  for (const s of D.scrutins) {
    if (!themes || !(s.themes || []).some(t => themes.includes(t))) continue;
    const v = s.votes && s.votes[e.uid];
    if (v !== 'pour' && v !== 'contre') continue;
    const pos = positionBloc(s);
    if (!pos) continue;
    n++; if (pos === v) m++;
  }
  return { pct: n ? Math.round(100 * m / n) : null, n };
}
const PILIERS = [
  { titre: 'Services publics', desc: 'santé, école, collectivités, sécurité', themes: ['Santé & médicaments', 'École & éducation', 'Collectivités & territoires', 'Sécurité & immigration', 'Services publics & audiovisuel'] },
  { titre: 'Le peuple · pouvoir d’achat & travail', desc: 'prestations, retraites, chômage', themes: ['Prestations sociales & retraites', 'Travail & chômage', 'Prix & pouvoir d’achat'] },
  { titre: 'Biodiversité & environnement', desc: 'énergie, climat, accords commerciaux agricoles', themes: ['Écologie & énergie', 'Agriculture & accords commerciaux'] },
];
function renderBlocThemes() {
  const elus = elusOf();
  const themes = [...new Set(D.scrutins.flatMap(s => s.themes || []))].sort();
  const head = '<tr><th>Thème</th>' + elus.map(e => '<th>' + e.nom + '</th>').join('') + '</tr>';
  const rows = themes.map(t => {
    const cells = elus.map(e => {
      const r = blocPctSurThemes(e, [t]);
      if (r.pct === null) return '<td class="cell-vide">—</td>';
      return '<td class="' + (r.pct >= 50 ? 'haut' : '') + '" title="' + r.n + ' scrutins">' + r.pct + ' %</td>';
    }).join('');
    return '<tr><td>' + t + '</td>' + cells + '</tr>';
  }).join('');
  const piliers = PILIERS.map(p => {
    const vals = elus.map(e => {
      const r = blocPctSurThemes(e, p.themes);
      return e.nom + ' : ' + (r.pct === null ? '—' : '<strong>' + r.pct + ' %</strong>');
    }).join(' · ');
    return '<div class="carte pilier"><h3>' + p.titre + '</h3><p class="note">' + p.desc + '</p><p class="pilier-vals">' + vals + '</p></div>';
  }).join('');
  document.getElementById('bloc-themes').innerHTML =
    '<h3>Par thème : % de votes communs avec la majorité présidentielle</h3>' +
    '<div class="table-wrap"><table class="bloc-table"><thead>' + head + '</thead><tbody>' + rows + '</tbody></table></div>' +
    '<div class="grid" style="margin-top:14px">' + piliers + '</div>';
}

function repartition(e) {
  let pour = 0, contre = 0, abst = 0, absent = 0;
  for (const s of D.scrutins) {
    const v = s.votes[e.uid];
    if (v === 'pour') pour++; else if (v === 'contre') contre++; else if (v === 'abstention') abst++; else absent++;
  }
  return { pour, contre, abst, absent, total: pour + contre + abst + absent };
}
function voteBar(e) {
  const r = repartition(e);
  if (!r.total) return '';
  const p = (n) => Math.round(100 * n / r.total);
  return '<span class="vb pour" style="width:' + p(r.pour) + '%" title="POUR ' + r.pour + '"></span>' +
         '<span class="vb contre" style="width:' + p(r.contre) + '%" title="CONTRE ' + r.contre + '"></span>' +
         '<span class="vb abst" style="width:' + p(r.abst) + '%" title="ABSTENTION ' + r.abst + '"></span>' +
         '<span class="vb absent" style="width:' + p(r.absent) + '%" title="ABSENT ' + r.absent + '"></span>';
}

// --- Carte PNG partageable (téléchargement uniquement, pas d'aperçu inline) ---
function carteSVG(e) {
  const s = D.stats[e.uid] || {};
  const aff = affinite(e);
  const a = (D.activite && D.activite[e.uid]) || { metriques: [] };
  const val = (m, p) => { const x = a.metriques.find(y => y.mesure === m && y.periode === p); return x ? x.valeur : '—'; };
  const taux = s.scrutins ? Math.round(100 * s.participes / s.scrutins) : 0;
  const titre = e.chambre === 'AN' ? e.circo + 'ᵉ circonscription de l\'Aude' : 'Sénat — Aude';
  const esc = t => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  return `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="750" viewBox="0 0 600 750">
  <rect width="600" height="750" rx="24" fill="#ffffff"/>
  <rect x="0" y="0" width="600" height="14" rx="7" fill="#c8102e"/>
  <text x="40" y="72" fill="#c8102e" font-family="sans-serif" font-size="19" font-weight="bold" letter-spacing="2">L'AUDE AU PARLEMENT</text>
  <text x="40" y="135" fill="#17203a" font-family="Georgia, serif" font-size="44" font-weight="800">${esc(e.prenom)} ${esc(e.nom)}</text>
  <text x="40" y="170" fill="#c8102e" font-family="sans-serif" font-size="23" font-weight="700">${esc(e.groupe)}</text>
  <text x="40" y="200" fill="#5c6678" font-family="sans-serif" font-size="18">${esc(titre)}</text>
  <line x1="40" y1="235" x2="560" y2="235" stroke="#e6e1d5" stroke-width="2"/>
  <text x="40" y="290" fill="#5c6678" font-family="sans-serif" font-size="19" letter-spacing="1">PRÉSENCE AUX VOTES RÉCENTS</text>
  <text x="40" y="365" fill="#17203a" font-family="Georgia, serif" font-size="96" font-weight="800">${taux}<tspan font-size="44"> %</tspan></text>
  <text x="40" y="415" fill="#5c6678" font-family="sans-serif" font-size="16">sur ${s.scrutins || 0} scrutins (${s.absents || 0} absences)</text>
  <text x="40" y="465" fill="#5c6678" font-family="sans-serif" font-size="19" letter-spacing="1">AMENDEMENTS</text>
  <text x="40" y="520" fill="#17203a" font-family="sans-serif" font-size="46" font-weight="800">${val('amendements', 'LEGISLATURE')}</text>
  <text x="320" y="465" fill="#5c6678" font-family="sans-serif" font-size="19" letter-spacing="1">QUESTIONS</text>
  <text x="320" y="520" fill="#17203a" font-family="sans-serif" font-size="46" font-weight="800">${val('questions-ecrites', 'LEGISLATURE')}</text>
  <text x="40" y="585" fill="#5c6678" font-family="sans-serif" font-size="19" letter-spacing="1">DISSIDENCES</text>
  <text x="40" y="640" fill="#e6a817" font-family="sans-serif" font-size="46" font-weight="800">${s.dissidences || 0}</text>
  <text x="320" y="585" fill="#5c6678" font-family="sans-serif" font-size="19" letter-spacing="1">AVEC LA MAJORITÉ PRÉS.</text>
  <text x="320" y="640" fill="#c8102e" font-family="sans-serif" font-size="46" font-weight="800">${aff.blocPct === null ? '—' : aff.blocPct}<tspan font-size="24"> %</tspan></text>
  <text x="320" y="664" fill="#5c6678" font-family="sans-serif" font-size="13">de votes communs (${aff.blocN} scrutins)</text>
  <text x="40" y="700" fill="#5c6678" font-family="sans-serif" font-size="14">Faits publics vérifiables — Assemblée nationale / Sénat (ODbL) · ${fmtDate(D.generatedAt)}</text>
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
    canvas.getContext('2d').drawImage(img, 0, 0, 1200, 1500);
    const a = document.createElement('a');
    a.download = 'carte-' + e.nom.toLowerCase().replace(/[^a-z]+/g, '-') + '.png';
    a.href = canvas.toDataURL('image/png');
    a.click();
    URL.revokeObjectURL(url);
    btn.textContent = 'Carte téléchargée ✓';
    setTimeout(() => { btn.textContent = 'Carte PNG'; }, 2000);
  };
  img.src = url;
}

function textePartage(e) {
  const s = D.stats[e.uid] || {};
  const aff = affinite(e);
  const taux = s.scrutins ? Math.round(100 * s.participes / s.scrutins) : 0;
  return e.prenom + ' ' + e.nom + ', élu·e de l\'Aude (' + e.groupe + ') : ' + taux + ' % de présence aux votes récents' +
    (aff.blocPct === null ? '' : ' — et ' + aff.blocPct + ' % de votes en commun avec la majorité présidentielle') +
    '. Chiffres officiels, vérifiables : ' + location.href;
}

// --- Rendu ---
function renderFiches(elus) {
  const grid = $('#fiches');
  grid.innerHTML = elus.map(e => {
    const s = D.stats[e.uid] || {};
    const a = (D.activite && D.activite[e.uid]) || { metriques: [] };
    const val = (m, p) => { const x = a.metriques.find(y => y.mesure === m && y.periode === p); return x ? x.valeur : '—'; };
    const taux = s.scrutins ? Math.round(100 * s.participes / s.scrutins) : 0;
    const titre = e.chambre === 'AN' ? e.circo + 'ᵉ circonscription' : 'Sénateur·rice';
    const aff = affinite(e);
    return `
    <article class="fiche" data-uid="${e.uid}">
      <div class="fiche-head"><h3>${e.prenom} ${e.nom}</h3><span class="groupe">${e.groupe}</span></div>
      <p class="circo">${titre} de l'Aude</p>
      <div class="big-stat"><span class="num">${taux} %</span><span class="lbl">de présence aux ${s.scrutins || 0} derniers votes (${s.absents || 0} absences)</span></div>
      <div class="vote-bar" title="Répartition de ses votes : vert=POUR, rouge=CONTRE, gris=abstention, clair=absent">${voteBar(e)}</div>
      <div class="mini-stats">
        <div><b>${val('amendements', 'LEGISLATURE')}</b><span>amendements</span></div>
        <div><b>${val('questions-ecrites', 'LEGISLATURE')}</b><span>questions</span></div>
        <div><b>${s.dissidences || 0}</b><span>dissidences</span></div>
      </div>
      <p class="bloc-pres-fiche">${aff.blocPct === null ? 'Votes communs avec la majorité présidentielle : pas assez de scrutins' : 'A voté <strong>avec la majorité présidentielle</strong> dans <span class="bloc-num">' + aff.blocPct + ' %</span> de ses votes <small>(' + aff.blocN + ' scrutins)</small>'}</p>
      <div class="btns">
        <button class="btn" data-action="dl">Carte PNG</button>
        <button class="btn secondaire" data-action="copy">Copier le texte</button>
      </div>
    </article>`;
  }).join('');
  grid.querySelectorAll('.fiche').forEach(card => {
    const e = elus.find(x => x.uid === card.dataset.uid);
    card.querySelector('[data-action="dl"]').addEventListener('click', ev => telechargerCarte(e, ev.target));
    card.querySelector('[data-action="copy"]').addEventListener('click', ev => {
      navigator.clipboard.writeText(textePartage(e)).then(() => {
        ev.target.textContent = 'Copié ✓';
        setTimeout(() => { ev.target.textContent = 'Copier le texte'; }, 2000);
      });
    });
  });
}

let themeActif = 'Marquants';
function renderSujets() {
  const tous = D.scrutins.flatMap(s => s.themes || []);
  const themes = [...new Set(tous)].sort();
  const chips = ['Marquants', 'Tous', ...themes];
  const ft = document.getElementById('filtres-themes');
  ft.innerHTML = chips.map(t => '<button class="filtre' + (t === themeActif ? ' actif' : '') + '" data-theme="' + t + '">' + t + '</button>').join('');
  ft.querySelectorAll('.filtre').forEach(b => b.addEventListener('click', () => { themeActif = b.dataset.theme; renderSujets(); }));
  let liste;
  if (themeActif === 'Marquants') liste = [...D.scrutins].sort((x, y) => importance(y) - importance(x)).slice(0, 12);
  else if (themeActif === 'Tous') liste = D.scrutins.filter(s => (s.themes || []).length);
  else liste = D.scrutins.filter(s => (s.themes || []).includes(themeActif));
  const elus = elusOf();
  document.getElementById('sujets-liste').innerHTML = liste.map(s => {
    const groupes = (s.groupes || []).map(g => {
      const pos = g.positionMajoritaire;
      const cls = pos === 'pour' ? 'pour' : pos === 'contre' ? 'contre' : 'abstention';
      return '<span class="groupe-pos" title="' + g.pour + ' pour / ' + g.contre + ' contre / ' + g.abstentions + ' abst. / ' + g.nonVotants + ' non-votants">' + g.label + ' : <span class="chip ' + cls + '">' + String(pos).toUpperCase() + '</span></span>';
    }).join(' ');
    const votesAude = elus.map(e => {
      const v = s.votes[e.uid];
      const key = v === 'pour' ? 'pour' : v === 'contre' ? 'contre' : v === 'abstention' ? 'abstention' : 'absent';
      return '<span class="groupe-pos"><strong>' + e.nom + '</strong> : <span class="chip ' + key + '">' + (v ? key.toUpperCase() : 'ABSENT') + '</span></span>';
    }).join(' ');
    const resClass = s.code === 'adopté' ? 'resultat-adopte' : 'resultat-rejete';
    const theme0 = (s.themes || [])[0] || '';
    return '<article class="sujet-carte"><div class="sujet-head"><span class="sujet-date">' + fmtDate(s.date) + '</span><span class="sujet-theme">' + theme0 + '</span><span class="' + resClass + '">' + (s.code || '') + '</span></div>' +
      '<p class="sujet-objet">' + (s.objet || '') + '</p>' +
      '<p class="sujet-clair"><strong>En clair :</strong> ' + enClair(s) + '</p>' +
      (theme0 && GLOSSAIRE[theme0] ? '<p class="sujet-glossaire">' + GLOSSAIRE[theme0] + '</p>' : '') +
      '<div class="sujet-groupes">' + groupes + '</div>' +
      '<div class="sujet-aude">' + votesAude + '</div></article>';
  }).join('') || '<p class="note">Aucun scrutin tagué sur ce thème dans la période récente.</p>';
}

function renderAffinites() {
  const elus = elusOf();
  document.getElementById('affinites-grid').innerHTML = elus.map(e => {
    const aff = affinite(e);
    const hero = aff.blocPct === null
      ? '<p class="note">Pas assez de scrutins pour calculer.</p>'
      : '<div class="bloc-hero"><span class="bloc-num">' + aff.blocPct + ' %</span><span class="bloc-lbl">de ses votes <strong>en commun avec la majorité présidentielle</strong><br><small>' + blocPresLabel(e) + ' — ' + aff.blocN + ' scrutins</small></span></div>' +
        '<div class="aff-bar hero"><span class="bloc-pres" style="width:' + aff.blocPct + '%"></span></div>';
    const bars = aff.list.map(x => '<div class="aff-row"><span class="aff-label">' + x.label + '</span><span class="aff-bar"><span class="' + (BLOC_PRESIDENTIEL.includes(x.label) ? 'bloc-pres' : '') + '" style="width:' + x.pct + '%"></span></span><span class="aff-pct">' + x.pct + ' %</span></div>').join('');
    return '<div class="carte"><h3>' + e.prenom + ' ' + e.nom + '</h3>' + hero + (bars ? '<p class="note" style="margin:10px 0 0">Votes communs avec les autres groupes :</p><div class="aff-liste">' + bars + '</div>' : '') + '</div>';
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
    const qs = (a.questions.recentes || []).map(q =>
      '<div class="question"><div class="q-head"><strong>QE n°' + q.numero + '</strong> · ' + fmtDate(q.dateDepot) + ' · ' + (q.rubrique || '?') + (q.ministere ? ' · ' + q.ministere : '') + ' · <em>' + (q.statut || '') + '</em></div><div class="q-texte">' + q.texte + '…</div></div>').join('');
    return '<div class="carte"><h3>' + e.prenom + ' ' + e.nom + '</h3><div class="stats-lignes">' + rows + '</div>' +
      (qs ? '<details style="margin-top:10px"><summary>Questions récentes (' + a.questions.total + ' au total)</summary>' + qs + '</details>' : '') +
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
    elus.map(e => '<th>' + e.nom + '<br><span style="font-weight:400;color:var(--gris)">' + (e.chambre === 'AN' ? 'AN' : 'Sénat') + '</span></th>').join('') + '</tr>';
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

function renderAll() {
  const elus = elusOf();
  renderFiches(elus);
  renderSujets();
  renderAffinites();
  renderBlocThemes();
  renderActivite(elus);
  renderTable();
}

document.querySelectorAll('.filtre').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.filtre').forEach(b => b.classList.remove('actif'));
    btn.classList.add('actif');
    chambre = btn.dataset.chambre;
    renderAll();
  });
});

async function boot() {
  const parts = D.parts || 0;
  for (let i = 0; i < parts; i++) {
    await new Promise((res, rej) => {
      const sc = document.createElement('script');
      sc.src = 'data/data-part-' + String(i).padStart(2, '0') + '.js';
      sc.onload = res; sc.onerror = rej;
      document.head.appendChild(sc);
    });
  }
  renderAll();
}
boot();
