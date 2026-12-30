import test from 'node:test';
import assert from 'node:assert/strict';
import { SECTORS, hitTest, polar, zones } from '../engine/board.ts';

test('ordre standard des secteurs', () => {
  assert.deepEqual(SECTORS, [20, 1, 18, 4, 13, 6, 10, 15, 2, 17, 3, 19, 7, 16, 8, 11, 14, 9, 12, 5]);
});

test('le centre de chacune des 60 zones dessinées renvoie la bonne valeur', () => {
  assert.equal(zones().length, 60);
  for (const { sector, mult, center } of zones()) assert.deepEqual(hitTest(...center), { sector, mult });
});

test('Bull, Double Bull et extérieur', () => {
  assert.deepEqual(hitTest(0, 0), { sector: 25, mult: 2 });
  assert.deepEqual(hitTest(0, 22), { sector: 25, mult: 1 });
  assert.equal(hitTest(90, 90), null);
});

test('frontières de secteurs autour du 20', () => {
  assert.equal(hitTest(...polar(90, 8.9)).sector, 20);
  assert.equal(hitTest(...polar(90, 9.1)).sector, 1);
  assert.equal(hitTest(...polar(90, -9.1)).sector, 5);
});
