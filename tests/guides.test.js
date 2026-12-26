'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const load = require('./load.js');

const { GUIDES, guideFor } = load(['workouts.js', 'guides.js'], '({ GUIDES, guideFor })');

test('guideFor busca por nombre sin importar tildes ni mayúsculas', () => {
  assert.equal(guideFor(' SENTADILLA ').name, 'Sentadilla');
});

test('un ejercicio propio no tiene guía', () => {
  assert.equal(guideFor('Mi ejercicio'), null);
});

for (const g of GUIDES) {
  test(`${g.name}: ficha completa`, () => {
    assert.ok(g.muscles.length && g.mistake);
    assert.ok(g.steps.length >= 3 && g.steps.length <= 5);
    assert.ok(g.poses.length >= 2 && g.poses.length <= 3);
  });

  test(`${g.name}: posturas dentro del lienzo`, () => {
    for (const p of g.poses) {
      assert.ok(p.label);
      for (const [x, y] of Object.values(p.joints)) assert.ok(x >= 0 && x <= 200 && y >= 0 && y <= 200);
    }
  });

  test(`${g.name}: las piernas no cambian de largo entre posturas`, () => {
    const side = g.poses.filter(p => p.view === 'side').map(p => p.joints);
    for (const [a, b] of [['hip', 'knee'], ['knee', 'ankle']]) {
      const len = side.map(j => Math.hypot(j[a][0] - j[b][0], j[a][1] - j[b][1]));
      if (len.length) assert.ok(Math.max(...len) / Math.min(...len) <= 1.05, `${a}-${b}: ${len}`);
    }
  });
}
