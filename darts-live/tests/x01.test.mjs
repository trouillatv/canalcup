import test from 'node:test';
import assert from 'node:assert/strict';
import { MISS, average, canSubmit, createMatch, dartLabel, dartValue, isValidDart, matchState, playTurn, submitTurn, undoTurn } from '../engine/x01.ts';

const S = (sector) => ({ sector, mult: 1 });
const D = (sector) => ({ sector, mult: 2 });
const T = (sector) => ({ sector, mult: 3 });
const DO = { start: 501, doubleIn: false, doubleOut: true };
const SO = { ...DO, doubleOut: false };
const play = (left, darts, rules = DO) => playTurn(left, true, darts, rules);

test('valeurs et libellés', () => {
  assert.equal(dartValue(T(20)), 60);
  assert.equal(dartValue(D(25)), 50);
  assert.equal(dartValue(MISS), 0);
  assert.deepEqual([T(20), D(8), S(15), S(25), D(25)].map(dartLabel), ['T20', 'D8', 'S15', 'Bull', 'Double Bull']);
});

test('impacts impossibles refusés', () => {
  for (const d of [T(25), S(21), S(0), S(2.5), { sector: 20, mult: 0 }]) assert.equal(isValidDart(d), false);
  assert.throws(() => play(501, [T(25)]));
});

test('T20 + S20 + manquée = 80', () => {
  assert.deepEqual(play(501, [T(20), S(20), MISS]), { status: 'ongoing', points: 80, remaining: 421, opened: true });
});

test('volée à zéro', () => assert.equal(play(501, [MISS, MISS, MISS]).remaining, 501));

test('sortie exacte sur double, y compris anticipée', () => {
  assert.equal(play(40, [D(20)]).status, 'win');
  assert.equal(play(170, [T(20), T(20), D(25)]).status, 'win');
  assert.equal(play(2, [MISS, D(1)]).status, 'win');
});

test('bust : dépassement, reste à 1, zéro sans double', () => {
  for (const [left, darts] of [[20, [T(20)]], [21, [S(20)]], [20, [S(20)]], [25, [S(25)]], [60, [T(20)]]]) {
    assert.deepEqual(play(left, darts), { status: 'bust', points: 0, remaining: left, opened: true });
  }
});

test('bust au milieu de la volée : score du début de tour restauré', () => {
  assert.equal(play(80, [T(20), T(20)]).remaining, 80);
});

test('aucun impact accepté après bust ou sortie, ni au-delà de trois', () => {
  assert.throws(() => play(40, [D(20), S(1)]));
  assert.throws(() => play(20, [T(20), S(1)]));
  assert.throws(() => play(501, [MISS, MISS, MISS, MISS]));
});

test('simple out : zéro suffit, rester à 1 est permis', () => {
  assert.equal(play(20, [S(20)], SO).status, 'win');
  assert.equal(play(21, [S(20)], SO).remaining, 1);
  assert.equal(play(20, [T(20)], SO).status, 'bust');
});

test('double in : rien ne compte avant le premier double', () => {
  const rules = { ...DO, doubleIn: true };
  assert.deepEqual(playTurn(501, false, [T(20), D(10), S(5)], rules), { status: 'ongoing', points: 25, remaining: 476, opened: true });
  assert.equal(playTurn(501, false, [T(20), T(20), MISS], rules).opened, false);
  assert.equal(playTurn(501, false, [D(25)], rules).remaining, 451);
});

test('validation : trois impacts, ou bust/sortie', () => {
  const m = createMatch(['A'], DO);
  assert.equal(canSubmit(m, []), false);
  assert.equal(canSubmit(m, [T(20)]), false);
  assert.equal(canSubmit(m, [T(20), T(20), T(20)]), true);
  assert.equal(canSubmit(createMatch(['A'], { ...DO, start: 40 }), [D(20)]), true);
  assert.throws(() => submitTurn(m, 0, [T(20)]));
});

test('501 complet en neuf fléchettes', () => {
  let m = createMatch(['A'], DO);
  m = submitTurn(m, 0, [T(20), T(20), T(20)]);
  m = submitTurn(m, 0, [T(20), T(20), T(20)]);
  m = submitTurn(m, 0, [T(20), T(19), D(12)]);
  const { winner, players } = matchState(m);
  assert.equal(winner, 0);
  assert.equal(players[0].count180, 2);
  assert.equal(average(players[0]), 167);
  assert.throws(() => submitTurn(m, 0, [MISS, MISS, MISS]));
});

test('alternance des tours et joueur actif seul autorisé', () => {
  let m = createMatch(['A', 'B'], DO);
  assert.throws(() => submitTurn(m, 1, [MISS, MISS, MISS]));
  m = submitTurn(m, 0, [T(20), MISS, MISS]);
  assert.equal(matchState(m).active, 1);
  assert.throws(() => submitTurn(m, 0, [MISS, MISS, MISS]));
});

test('un bust garde les impacts et compte trois fléchettes', () => {
  const m = submitTurn(createMatch(['A'], { ...DO, start: 40 }), 0, [T(20)]);
  const p = matchState(m).players[0];
  assert.deepEqual(m.turns[0].darts, [T(20)]);
  assert.deepEqual([p.remaining, p.darts, p.busts], [40, 3, 1]);
});

test('annuler une volée validée restaure le score', () => {
  const m = createMatch(['A'], DO);
  assert.deepEqual(undoTurn(submitTurn(m, 0, [T(20), T(20), T(20)])), m);
});
