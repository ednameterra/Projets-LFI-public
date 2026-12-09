// Quizz « Que votent vraiment vos députés ? » — chaque question = un vrai scrutin tracé.
const D = window.AUDE_DATA;
const Q = window.QUIZ;
if (!D || !Q) { document.body.innerHTML = '<p style="padding:40px">Données introuvables.</p>'; throw new Error('données manquantes'); }

const $ = sel => document.querySelector(sel);
const fmtDate = iso => new Date(iso).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });
$('#date-gen').textContent = fmtDate(D.generatedAt);
$('#sources').textContent = D.sources.join(' ; ');

const eluByUid = u => D.elus.find(e => e.uid === u);
const scrutinByUid = u => D.scrutins.find(s => s.uid === u);
const voteOf = (s, u) => (s.votes && s.votes[u]) || 'absent';
const VOTE_LABEL = { pour: 'POUR', contre: 'CONTRE', abstention: 'ABSTENTION', absent: 'ABSENT (non-votant)' };

// --- repères d'incohérence : vote de l'élu vs majorité présidentielle ---
const BLOC_AN = ['EPR', 'DEM', 'HOR', 'LIOT'], BLOC_SN = ['LREMP', 'RDSEP', 'UCI'];
const blocOf = chambre => chambre === 'AN' ? BLOC_AN : BLOC_SN;
const blocNom = chambre => chambre === 'AN' ? 'EPR · Renaissance · MoDem · Horizons · Liot' : 'LREMP · RDSEP · Union centriste';
function positionBloc(s) {
  let p = 0, c = 0;
  for (const g of (s.groupes || [])) if (blocOf(s.chambre).includes(g.label)) { p += g.pour || 0; c += g.contre || 0; }
  return p > c ? 'pour' : c > p ? 'contre' : null;
}
function positionGroupe(s, e) {
  const g = (s.groupes || []).find(x => x.label === e.groupe) || (s.groupes || []).find(x => x.label && e.groupe.includes(x.label));
  return g ? g.positionMajoritaire : null;
}
// % global de votes communs avec la majorité présidentielle (même calcul que la page données)
function blocPctGlobal(e) {
  let n = 0, m = 0;
  for (const s of D.scrutins) {
    const v = s.votes && s.votes[e.uid];
    if (v !== 'pour' && v !== 'contre') continue;
    const pos = positionBloc(s);
    if (!pos) continue;
    n++; if (pos === v) m++;
  }
  return n ? Math.round(100 * m / n) : null;
}

// même vulgarisation que la page données (à partir des seuls textes officiels)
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

const state = { file: [], serieIdx: 0, qIdx: 0, score: 0, total: 0, serieScore: 0, serieTotal: 0, repondu: false, avecBloc: 0, seriesFaites: new Set() };

function show(id) {
  for (const s of ['quiz-accueil', 'quiz-en-cours', 'quiz-fin']) $('#' + s).hidden = (s !== id);
}

// annonce « tous sujets confondus » : % de votes communs avec la majorité présidentielle, par député RN et global
function blocGlobalRN() {
  const rn = new Set(D.elus.filter(e => e.chambre === 'AN').map(e => e.uid));
  let n = 0, m = 0;
  for (const s of D.scrutins) {
    const pos = positionBloc(s);
    if (!pos) continue;
    for (const u of rn) {
      const v = s.votes && s.votes[u];
      if (v === 'pour' || v === 'contre') { n++; if (v === pos) m++; }
    }
  }
  return { pct: n ? Math.round(100 * m / n) : null, n };
}
function annonceFinale() {
  const g = blocGlobalRN();
  const parElu = D.elus.filter(e => e.chambre === 'AN').map(e => {
    const p = blocPctGlobal(e);
    return e.prenom + ' ' + e.nom + ' : <strong>' + (p === null ? '—' : p + ' %') + '</strong>';
  }).join(' · ');
  return '<div class="reperes annonce-finale">' +
    '<p class="rep-vedette">Tous sujets confondus : <strong>' + (g.pct === null ? '—' : g.pct + ' %') + '</strong> des votes des députés RN de l’Aude rejoignent la majorité présidentielle (' + g.n + ' votes pour/contre pris en compte).</p>' +
    '<p class="rep-ligne">Par député — ' + parElu + '</p>' +
    '<p class="rep-ligne">Détail scrutin par scrutin, sources officielles : <a href="donnees.html">page données complète →</a></p>' +
    '</div>';
}

function renderAccueil() {
  const el = $('#quiz-accueil');
  el.innerHTML = '<h2>Choisissez une série</h2>' +
    '<p class="note">' + Q.series.length + ' séries · ' + Q.series.reduce((n, s) => n + s.questions.length, 0) + ' questions au total. Chaque question = un vote réel de vos élus de l’Aude.</p>' +
    '<div class="series-grid">' + Q.series.map((s, i) =>
      '<div class="serie-carte"><h3>' + s.titre + '</h3><p class="note">' + s.accroche + '</p>' +
      '<p class="note">' + s.questions.length + ' question' + (s.questions.length > 1 ? 's' : '') + (state.seriesFaites.has(s.id) ? ' · ✓ faite' : '') + '</p>' +
      '<button class="btn" data-serie="' + i + '">Commencer</button></div>').join('') + '</div>' +
    '<p style="margin-top:18px"><button class="btn secondaire" id="btn-tout">Tout enchaîner (' + Q.series.reduce((n, s) => n + s.questions.length, 0) + ' questions)</button></p>';
  el.querySelectorAll('[data-serie]').forEach(b => b.addEventListener('click', () => startSerie(+b.dataset.serie, false)));
  $('#btn-tout').addEventListener('click', () => startSerie(0, true));
  show('quiz-accueil');
}

function startSerie(i, tout) {
  state.file = tout ? Q.series.map((_, k) => k) : [i];
  state.serieIdx = 0;
  state.qIdx = 0;
  state.serieScore = 0; state.serieTotal = 0;
  state.seriesFaites.add(Q.series[state.file[0]].id);
  renderQuestion();
}

function questionCourante() {
  const serie = Q.series[state.file[state.serieIdx]];
  return { serie, q: serie.questions[state.qIdx] };
}

function renderQuestion() {
  const { serie, q } = questionCourante();
  state.seriesFaites.add(serie.id);
  const s = scrutinByUid(q.scrutin);
  const e = eluByUid(q.elu);
  state.repondu = false;
  const chambre = s.chambre === 'AN' ? 'Assemblée nationale' : 'Sénat';
  const el = $('#quiz-en-cours');
  el.innerHTML =
    '<p class="kicker">Série « ' + serie.titre + ' » — question ' + (state.qIdx + 1) + '/' + serie.questions.length +
    (state.serieTotal ? ' · score ' + state.serieScore + '/' + state.serieTotal : '') + '</p>' +
    '<div class="question-carte">' +
    '<p class="situation">' + q.situation + '</p>' +
    '<div class="scrutin-box"><span class="sujet-date">' + fmtDate(s.date) + ' · ' + chambre + '</span>' +
    '<p class="sujet-objet">' + (s.objet || '') + '</p>' +
    (q.detail ? '<p class="amdt-detail"><strong>Ce que prévoit l’amendement :</strong> ' + q.detail + '</p>' : '') +
    (q.contexte ? '<p class="contexte"><strong>' + q.contexte.split(' — ')[0] + '</strong> — ' + q.contexte.split(' — ').slice(1).join(' — ') + '</p>' : '') +
    '</div>' +
    '<p class="q-vote">Que vote <strong>' + e.prenom + ' ' + e.nom + '</strong> (' + e.groupe + ')&nbsp;?</p>' +
    '<div class="reponses">' + ['pour', 'contre', 'abstention', 'absent'].map(v =>
      '<button class="btn reponse" data-vote="' + v + '">' + VOTE_LABEL[v] + '</button>').join('') + '</div>' +
    '<div class="reveal" hidden></div>' +
    '</div>';
  el.querySelectorAll('.reponse').forEach(b => b.addEventListener('click', () => repondre(b.dataset.vote)));
  show('quiz-en-cours');
}

function repondre(choix) {
  if (state.repondu) return;
  state.repondu = true;
  const { serie, q } = questionCourante();
  const s = scrutinByUid(q.scrutin);
  const e = eluByUid(q.elu);
  const reel = voteOf(s, q.elu);
  const ok = choix === reel;
  state.total++; state.serieTotal++;
  if (ok) { state.score++; state.serieScore++; }
  document.querySelectorAll('.reponse').forEach(b => {
    b.disabled = true;
    if (b.dataset.vote === reel) b.classList.add('bonne');
    else if (b.dataset.vote === choix) b.classList.add('mauvaise');
  });
  const autres = D.elus.filter(x => x.uid !== e.uid && x.chambre === 'AN').map(x => {
    const v = voteOf(s, x.uid);
    return '<span class="groupe-pos"><strong>' + x.nom + '</strong>&nbsp;: <span class="chip ' + v + '">' + VOTE_LABEL[v] + '</span></span>';
  }).join(' ');
  const resClass = s.code === 'adopté' ? 'resultat-adopte' : 'resultat-rejete';
  const bPos = positionBloc(s);
  const gPos = positionGroupe(s, e);
  const avecBloc = (reel === 'pour' || reel === 'contre') && bPos && reel === bPos;
  const dissidence = (reel === 'pour' || reel === 'contre') && gPos && reel !== gPos;
  const pctG = blocPctGlobal(e);
  if (avecBloc) state.avecBloc++;
  const reveal = document.querySelector('.reveal');
  reveal.hidden = false;
  reveal.innerHTML =
    '<p class="reveal-titre">' + (ok ? '✓ Bonne réponse' : '✗ Raté') + ' — <strong>' + e.prenom + ' ' + e.nom + ' a voté&nbsp;:</strong> <span class="chip ' + reel + ' big">' + VOTE_LABEL[reel] + '</span></p>' +
    '<p class="sujet-clair"><strong>En clair :</strong> ' + enClair(s) + '</p>' +
    '<p class="note">Résultat du scrutin&nbsp;: <strong class="' + resClass + '">' + (s.code || '—') + '</strong> · le ' + fmtDate(s.date) + ' (' + (s.chambre === 'AN' ? 'Assemblée nationale' : 'Sénat') + ')</p>' +
    '<div class="reperes">' +
    (avecBloc ? '<p class="rep-vedette">★ Sur ce scrutin, ' + e.nom + ' a voté exactement comme la majorité présidentielle.</p>' : '') +
    '<p class="rep-titre">Ce vote, mis en regard&nbsp;:</p>' +
    (bPos ? '<p class="rep-ligne">La <strong>majorité présidentielle</strong> (' + blocNom(s.chambre) + ') votait majoritairement <span class="chip ' + bPos + '">' + VOTE_LABEL[bPos] + '</span> → ' +
      (avecBloc ? '<strong class="rep-oui">' + e.nom + ' a voté AVEC la majorité présidentielle</strong>' : e.nom + ' n’a pas voté avec la majorité présidentielle') + '</p>' : '') +
    (gPos ? '<p class="rep-ligne">Son propre groupe (' + e.groupe + ') votait majoritairement <span class="chip ' + gPos + '">' + VOTE_LABEL[gPos] + '</span>' +
      (dissidence ? ' → <strong>dissidence</strong>&nbsp;: vote contraire à la majorité de son groupe' : '') + '</p>' : '') +
    (pctG !== null ? '<p class="rep-ligne">Sur l’ensemble des scrutins suivis&nbsp;: <strong>' + pctG + ' %</strong> des votes de ' + e.nom + ' rejoignent la majorité présidentielle.</p>' : '') +
    '</div>' +
    '<div class="sujet-aude"><span class="note">Les autres élus de l’Aude sur ce même vote&nbsp;:</span> ' + autres + '</div>' +
    '<p class="note">Source&nbsp;: scrutins publics du Parlement (API Tricoteuses, ODbL) — vérifiable.</p>' +
    '<button class="btn" id="btn-suivant">' + (state.qIdx + 1 < serie.questions.length ? 'Question suivante →' : 'Voir le résultat de la série →') + '</button>';
  $('#btn-suivant').addEventListener('click', () => {
    if (state.qIdx + 1 < serie.questions.length) { state.qIdx++; renderQuestion(); }
    else renderFinSerie();
  });
  reveal.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

function renderFinSerie() {
  const serie = Q.series[state.file[state.serieIdx]];
  state.seriesFaites.add(serie.id);
  const reste = state.file.slice(state.serieIdx + 1);
  const toutFait = [...state.seriesFaites].length >= Q.series.length;
  const el = $('#quiz-fin');
  el.innerHTML =
    '<div class="question-carte fin">' +
    '<h2>Série « ' + serie.titre + ' » terminée</h2>' +
    '<p class="score"><span class="num">' + state.serieScore + '/' + state.serieTotal + '</span> <span class="lbl">bonnes réponses sur cette série' + (state.file.length > 1 ? ' · ' + state.score + '/' + state.total + ' au total' : '') + '</span></p>' +
    (reste.length
      ? '<button class="btn" id="btn-serie-suivante">Série suivante : ' + Q.series[reste[0]].titre + ' →</button> '
      : '') +
    (state.avecBloc
      ? '<p class="rep-vedette">★ Sur les ' + state.total + ' questions jouées, <strong>' + state.avecBloc + ' votes</strong> sont identiques à ceux de la majorité présidentielle.</p>' : '') +
    (toutFait
      ? '<p class="note">Vous avez fait toutes les séries — score global ' + state.score + '/' + state.total + '.</p>' + annonceFinale() : '') +
    '<p style="margin-top:14px"><a class="btn cta-donnees" href="donnees.html">Voir toutes les données des élus de l’Aude →</a></p>' +
    '<p><button class="btn secondaire" id="btn-accueil">← Toutes les séries</button></p>' +
    '</div>';
  if (reste.length) $('#btn-serie-suivante').addEventListener('click', () => { state.serieIdx++; state.qIdx = 0; state.serieScore = 0; state.serieTotal = 0; state.seriesFaites.add(Q.series[reste[0]].id); renderQuestion(); });
  $('#btn-accueil').addEventListener('click', renderAccueil);
  show('quiz-fin');
}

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
  renderAccueil();
  // exposé pour les tests automatisés
  window.__quiz = { state, startSerie, renderAccueil, renderQuestion, renderFinSerie, repondre, questionCourante, voteOf, scrutinByUid, eluByUid, positionBloc, positionGroupe, blocPctGlobal, blocGlobalRN, annonceFinale };
}
boot();
