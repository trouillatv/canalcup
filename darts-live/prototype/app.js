import { MISS, average, canSubmit, createMatch, dartLabel, dartValue, matchState, playTurn, submitTurn, undoTurn } from './x01.js';
import { RADIUS, hitTest, zones } from './board.js';

const $ = (id) => document.getElementById(id);
const app = $('app');
const MOI = 0;

// ---------- État et sauvegarde locale ----------

const store = {
  get(key) { try { return JSON.parse(localStorage.getItem(key)); } catch { return null; } },
  set(key, value) { try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* stockage indisponible */ } },
};

const options = { doubleIn: false, doubleOut: true, ...store.get('darts-options') };
let game = null; // { match, darts } : partie en cours et volée non validée
let samTimer = null;
let onHit = null; // action quand une zone de la cible est touchée

const save = () => store.set('darts-game', game);

// ---------- Cible tactile ----------

const COLORS = { 1: ['#24374e', '#e6e2d6'], 2: ['#19a68f', '#63e6cf'], 3: ['#e2584a', '#ff9d8d'] };

function boardSvg(attrs = '') {
  const parts = zones().map(({ sector, mult, path, center: [x, y], dark }) => {
    const single = mult === 1;
    const label = single ? sector : mult === 2 ? 'D' : 'T';
    const ink = single && dark ? '#fff' : '#0d1724';
    return `<path class="z" data-z="${sector}-${mult}" d="${path}" fill="${COLORS[mult][dark ? 0 : 1]}"/>
      <text x="${x}" y="${y}" font-size="${single ? 13 : 8}" fill="${ink}">${label}</text>`;
  });
  return `<svg class="board" viewBox="-101 -101 202 202" ${attrs}>${parts.join('')}
    <circle class="z" data-z="25-1" r="${RADIUS.bull}" fill="#19a68f"/>
    <circle class="z" data-z="25-2" r="${RADIUS.doubleBull}" fill="#e2584a"/>
    <text y="-22" font-size="9" fill="#0d1724">25</text><text font-size="12" fill="#0d1724">50</text></svg>`;
}

// L'impact est enregistré au relâchement : on peut glisser pour corriger sans second clic.
function bindBoard(svg) {
  const bubble = $('bubble');
  let pointer = null;

  const locate = (e) => {
    const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM().inverse());
    return hitTest(p.x, p.y);
  };
  const show = (e) => {
    const dart = locate(e);
    svg.querySelector('.hot')?.classList.remove('hot');
    bubble.hidden = !dart;
    if (!dart) return;
    svg.querySelector(`[data-z="${dart.sector}-${dart.mult}"]`).classList.add('hot');
    bubble.textContent = dartLabel(dart);
    bubble.style.left = `${Math.min(Math.max(e.clientX, 80), innerWidth - 80)}px`;
    bubble.style.top = `${Math.max(e.clientY - 46, 60)}px`;
  };
  const clear = () => {
    pointer = null;
    bubble.hidden = true;
    svg.querySelector('.hot')?.classList.remove('hot');
  };

  svg.addEventListener('pointerdown', (e) => {
    if (pointer !== null || e.button !== 0) return;
    pointer = e.pointerId;
    svg.setPointerCapture(pointer);
    show(e);
  });
  svg.addEventListener('pointermove', (e) => { if (e.pointerId === pointer) show(e); });
  svg.addEventListener('pointercancel', clear);
  svg.addEventListener('pointerup', (e) => {
    if (e.pointerId !== pointer) return;
    const dart = locate(e);
    clear();
    if (dart) onHit?.(dart);
  });
}

// ---------- Vidéo factice ----------

const scene = `<svg class="scene" viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" aria-label="Vidéo simulée de Sam">
  <rect width="400" height="300" fill="#5b7894"/><rect y="235" width="400" height="65" fill="#39485a"/>
  <rect x="292" y="50" width="86" height="100" rx="6" fill="#263547"/>
  <circle cx="335" cy="100" r="37" fill="#111c29"/><circle cx="335" cy="100" r="30" fill="#e6e2d6"/>
  <circle cx="335" cy="100" r="20" fill="none" stroke="#e2584a" stroke-width="5"/><circle cx="335" cy="100" r="5" fill="#19a68f"/>
  <path d="M70 300 78 190q6-34 40-34t42 34l8 110z" fill="#e2584a"/>
  <circle cx="122" cy="112" r="31" fill="#d9a07c"/><path d="M90 108q0-36 34-36 30 0 30 24-28-6-40 4-6 10-24 8z" fill="#2b2230"/>
  <g class="arm"><path d="M136 186 184 168 196 118" fill="none" stroke="#d9a07c" stroke-width="19" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M184 108h40" stroke="#fff" stroke-width="4"/><path d="M184 108l-14-7v14z" fill="#ffb938"/></g></svg>`;

// ---------- Écrans ----------

function home() {
  clearTimeout(samTimer);
  onHit = null;
  const saved = store.get('darts-game');
  const resume = saved && matchState(saved.match).winner === null && saved.match.turns.length + saved.darts.length > 0;

  app.innerHTML = `<div class="page">
    <div class="hero"><div><h1>Darts Live</h1><p class="soft">De vraies fléchettes, un score sans calcul.</p></div>${boardSvg('aria-hidden="true"')}</div>
    <div class="modes">
      ${resume ? `<button class="main" id="resume"><strong>Reprendre la partie</strong><span>${saved.match.players.join(' contre ')}, volée ${saved.match.turns.length + 1}</span></button>` : ''}
      <button ${resume ? '' : 'class="main"'} id="solo"><strong>501 en solo</strong><span>Sans compte ni connexion</span></button>
      <button id="versus"><strong>501 contre Sam</strong><span>Adversaire et vidéo simulés, pour juger la bascule d'écran</span></button>
      <button id="touch"><strong>Test du doigt</strong><span>20 zones à toucher pour mesurer la précision de la cible</span></button>
      <button id="cricket"><strong>Tableau Cricket</strong><span>Maquette visuelle, pas encore jouable</span></button>
    </div>
    <div class="options">
      <label><input type="checkbox" id="doubleOut" ${options.doubleOut ? 'checked' : ''}> Sortie sur un double</label>
      <label><input type="checkbox" id="doubleIn" ${options.doubleIn ? 'checked' : ''}> Entrée sur un double</label>
    </div></div>`;

  for (const id of ['doubleOut', 'doubleIn']) {
    $(id).onchange = (e) => { options[id] = e.target.checked; store.set('darts-options', options); };
  }
  if (resume) $('resume').onclick = () => { game = saved; matchScreen(); };
  $('solo').onclick = () => start(['Moi']);
  $('versus').onclick = () => start(['Moi', 'Sam']);
  $('touch').onclick = touchTest;
  $('cricket').onclick = cricket;
}

function start(players) {
  game = { match: createMatch(players, { start: 501, ...options }), darts: [] };
  save();
  matchScreen();
}

function matchScreen() {
  clearTimeout(samTimer);
  const { match, darts } = game;
  const state = matchState(match);
  if (state.winner !== null) return summary();

  const myTurn = state.active === MOI;
  const online = match.players.length > 1;
  const p = state.players[state.active];
  const turn = playTurn(p.remaining, p.opened, darts, match.rules);
  // Le score affiché suit la volée en cours ; un bust réaffiche le score de départ.
  const shown = state.players.map((x, i) => (i === state.active ? turn.remaining : x.remaining));
  const me = state.players[MOI];

  const opponent = online
    ? `<div class="score ${myTurn ? 'film' : 'on'}">${myTurn ? scene : ''}<span>Sam</span><b>${shown[1]}</b></div>`
    : `<div class="score facts"><span>Moyenne <b>${average(me).toFixed(1)}</b></span><span>Fléchettes <b>${me.darts}</b></span></div>`;

  const message = {
    ongoing: p.opened || turn.opened ? '' : 'Double pour entrer',
    bust: '<span class="bust">Bust, volée annulée</span>',
    win: '<span class="win">Sortie réussie</span>',
  }[turn.status];

  app.innerHTML = `<div class="match">
    <div class="top"><button id="quit">Quitter</button><button id="history">Volées</button>
      <span class="turn ${myTurn ? '' : 'away'}">${myTurn ? 'À moi de jouer' : 'Tour de Sam'}</span></div>
    <div class="scores"><div class="score ${myTurn ? 'on' : ''}"><span>Moi</span><b>${shown[MOI]}</b></div>${opponent}</div>
    <div class="stage">${myTurn ? boardSvg('role="img" aria-label="Cible tactile. Une saisie par liste est disponible."') : `<div class="video">${scene}<span class="tag">Vidéo simulée</span><span class="me">Moi</span></div>`}</div>
    <div class="foot">
      <div class="darts">${[0, 1, 2].map((i) => `<span class="${darts[i] ? 'set' : ''}">${darts[i] ? dartLabel(darts[i]) : ''}</span>`).join('')}</div>
      <div class="sum"><span>Volée <b>${darts.reduce((sum, d) => sum + dartValue(d), 0)}</b></span>${message}<span>Reste <b>${turn.remaining}</b></span></div>
      ${myTurn
        ? `<div class="acts"><button id="miss">Manquée</button><button id="undo">Annuler</button><button class="main" id="ok">Valider</button></div>`
        : `<div class="acts"><button disabled>Micro</button><button disabled>Caméra</button><button id="skip">Passer l'attente</button></div>`}
    </div></div>`;

  $('quit').onclick = home;
  $('history').onclick = history;
  if (!myTurn) {
    onHit = null;
    $('skip').onclick = () => { while (matchState(game.match).active !== MOI && matchState(game.match).winner === null) samPlays(); matchScreen(); };
    samTimer = setTimeout(() => { samPlays(); matchScreen(); }, 1500);
    return;
  }

  const full = darts.length === 3 || turn.status !== 'ongoing';
  onHit = full ? null : addDart;
  bindBoard(app.querySelector('.board'));
  $('miss').disabled = full;
  $('miss').onclick = () => addDart(MISS);
  $('undo').disabled = darts.length === 0;
  $('undo').onclick = () => { game.darts = darts.slice(0, -1); save(); matchScreen(); };
  $('ok').disabled = !canSubmit(match, darts);
  $('ok').onclick = validate;
}

function addDart(dart) {
  game.darts = [...game.darts, dart];
  save();
  navigator.vibrate?.(15);
  matchScreen();
  $('live').textContent = `${dartLabel(dart)}, ${dartValue(dart)}`;
}

function validate() {
  const { active } = matchState(game.match);
  game = { match: submitTurn(game.match, active, game.darts), darts: [] };
  save();
  matchScreen();
}

// Adversaire de démonstration : vise le 20, puis un double quand il peut sortir.
function samPlays() {
  if (canSubmit(game.match, game.darts)) {
    game = { match: submitTurn(game.match, 1, game.darts), darts: [] };
  } else {
    const p = matchState(game.match).players[1];
    const left = playTurn(p.remaining, p.opened, game.darts, game.match.rules).remaining;
    const luck = Math.random();
    let dart = [{ sector: 20, mult: 1 }, { sector: 5, mult: 1 }, { sector: 1, mult: 1 }, { sector: 20, mult: 3 }][Math.floor(luck * 4)];
    if (left <= 40 || !p.opened) dart = luck < 0.35 ? { sector: left <= 40 ? Math.max(1, Math.floor(left / 2)) : 20, mult: 2 } : MISS;
    game.darts = [...game.darts, dart];
  }
  save();
}

function openDialog(html) {
  $('dialog').innerHTML = `<div>${html}<button id="close">Fermer</button></div>`;
  $('close').onclick = () => $('dialog').close();
  $('dialog').showModal();
}

function turnsTable(match) {
  const { results } = matchState(match);
  const rows = match.turns.map(({ player, darts }, i) => `<tr><td>${match.players[player]}</td><td>${darts.map(dartLabel).join(', ')}</td>
    <td>${results[i].status === 'bust' ? 'Bust' : results[i].points}</td><td>${results[i].remaining}</td></tr>`);
  return rows.length
    ? `<table><tr><th>Joueur</th><th>Impacts</th><th>Points</th><th>Reste</th></tr>${rows.reverse().join('')}</table>`
    : '<p class="soft">Aucune volée validée pour le moment.</p>';
}

function history() {
  clearTimeout(samTimer);
  const { match, darts } = game;
  const solo = match.players.length === 1;
  const state = matchState(match);
  const typing = state.active === MOI && onHit;
  const sectors = [20, 19, 18, 17, 16, 15, 14, 13, 12, 11, 10, 9, 8, 7, 6, 5, 4, 3, 2, 1];
  const all = [...sectors.flatMap((sector) => [1, 2, 3].map((mult) => ({ sector, mult }))), { sector: 25, mult: 1 }, { sector: 25, mult: 2 }, MISS];

  openDialog(`<h2>Volées</h2>${turnsTable(match)}
    ${solo && match.turns.length ? '<button id="undoTurn">Annuler la dernière volée validée</button>' : ''}
    ${typing ? `<details><summary>Saisir un impact par liste</summary><br><div class="list">${all.map((d, i) => `<button data-i="${i}">${dartLabel(d)}</button>`).join('')}</div></details>` : ''}`);

  $('dialog').onclose = () => { $('dialog').onclose = null; matchScreen(); };
  if ($('undoTurn')) $('undoTurn').onclick = () => { game = { match: undoTurn(match), darts: [] }; save(); $('dialog').close(); };
  for (const b of $('dialog').querySelectorAll('[data-i]')) {
    b.onclick = () => { game.darts = [...darts, all[b.dataset.i]]; save(); $('dialog').close(); };
  }
}

function summary() {
  const { match } = game;
  const { winner, players } = matchState(match);
  const p = players[MOI];
  const title = match.players.length === 1 ? `501 terminé en ${p.darts} fléchettes` : winner === MOI ? 'Victoire contre Sam' : 'Sam gagne la manche';
  onHit = null;
  app.innerHTML = `<div class="page"><h1>${title}</h1>
    <div class="stats"><div><b>${average(p).toFixed(1)}</b>Moyenne sur trois fléchettes</div><div><b>${p.best}</b>Meilleure volée</div>
      <div><b>${p.count180}</b>180</div><div><b>${p.busts}</b>Bust</div></div>
    <div class="row"><button class="main" id="again">Rejouer</button><button id="home">Accueil</button></div>
    <h2>Toutes les volées</h2>${turnsTable(match)}</div>`;
  $('again').onclick = () => start(match.players);
  $('home').onclick = home;
}

// ---------- Test de précision au doigt ----------

function touchTest() {
  // Mélange équilibré : 8 triples, 8 doubles, 4 simples.
  const pick = (mult, n) => zones().filter((z) => z.mult === mult).sort(() => Math.random() - 0.5).slice(0, n);
  const goals = [...pick(3, 8), ...pick(2, 8), ...pick(1, 4)].sort(() => Math.random() - 0.5);
  const answers = [];
  const began = performance.now();

  const draw = () => {
    if (answers.length === goals.length) return touchResult(goals, answers, (performance.now() - began) / 1000);
    app.innerHTML = `<div class="match"><div class="top"><button id="quit">Quitter</button><span class="turn">${answers.length + 1} sur ${goals.length}</span></div>
      <div><p class="soft">Touche cette zone, naturellement</p><p class="goal">${dartLabel(goals[answers.length])}</p></div>
      <div class="stage">${boardSvg()}</div><p class="soft">L'impact compte quand tu lèves le doigt.</p></div>`;
    $('quit').onclick = home;
    onHit = (dart) => { answers.push(dart); navigator.vibrate?.(15); draw(); };
    bindBoard(app.querySelector('.board'));
  };
  draw();
}

function touchResult(goals, answers, seconds) {
  onHit = null;
  const same = (i) => goals[i].sector === answers[i].sector && goals[i].mult === answers[i].mult;
  const rate = (mult) => {
    const list = goals.map((g, i) => i).filter((i) => goals[i].mult === mult);
    return `${list.filter(same).length} / ${list.length}`;
  };
  const errors = goals.map((g, i) => i).filter((i) => !same(i));
  const text = `Darts Live, test du doigt : triples ${rate(3)}, doubles ${rate(2)}, simples ${rate(1)}, ${(seconds / goals.length).toFixed(1)} s par impact, écran ${innerWidth} x ${innerHeight}. Erreurs : ${errors.map((i) => `${dartLabel(goals[i])} lu ${dartLabel(answers[i])}`).join(', ') || 'aucune'}.`;

  app.innerHTML = `<div class="page"><h1>${goals.length - errors.length} zones justes sur ${goals.length}</h1>
    <div class="stats"><div><b>${rate(3)}</b>Triples</div><div><b>${rate(2)}</b>Doubles</div><div><b>${rate(1)}</b>Simples</div><div><b>${(seconds / goals.length).toFixed(1)} s</b>Par impact</div></div>
    <p id="report">${text}</p>
    <div class="row"><button class="main" id="copy">Copier le résultat</button><button id="again">Recommencer</button><button id="home">Accueil</button></div></div>`;
  $('copy').onclick = async () => {
    try { await navigator.clipboard.writeText(text); $('copy').textContent = 'Copié'; }
    catch { getSelection().selectAllChildren($('report')); $('copy').textContent = 'Texte sélectionné'; }
  };
  $('again').onclick = touchTest;
  $('home').onclick = home;
}

// ---------- Maquette Cricket ----------

function cricket() {
  const marks = ['', '<path d="M6 28 28 6"/>', '<path d="M6 28 28 6M6 6 28 28"/>', '<path d="M9 25 25 9M9 9 25 25"/><circle cx="17" cy="17" r="15"/>'];
  const names = ['aucune marque', 'une marque', 'deux marques', 'fermé'];
  const icon = (n) => `<svg viewBox="0 0 34 34" role="img" aria-label="${names[n]}">${marks[n]}</svg>`;
  const rows = [['20', 3, 1], ['19', 3, 3], ['18', 2, 0], ['17', 0, 3], ['16', 1, 0], ['15', 0, 0], ['Bull', 1, 2]];
  app.innerHTML = `<div class="page"><div class="top"><button id="home">Accueil</button><span class="turn">À moi de jouer</span></div>
    <p class="soft">Maquette avec des scores d'exemple. Trois marques ferment une cible.</p>
    <div class="scores"><div class="score on"><span>Moi</span><b>40</b></div><div class="score"><span>Sam</span><b>17</b></div></div>
    <table class="cricket"><tr><th>Moi</th><th>Cible</th><th>Sam</th></tr>${rows.map(([t, a, b]) => `<tr class="${a === 3 && b === 3 ? 'dead' : ''}"><td>${icon(a)}</td><td>${t}</td><td>${icon(b)}</td></tr>`).join('')}</table></div>`;
  $('home').onclick = home;
}

home();
