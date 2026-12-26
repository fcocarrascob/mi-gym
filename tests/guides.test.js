'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const load = require('./load.js');

const { GUIDES, guideFor } = load(['workouts.js', 'guides.js'], '({ GUIDES, guideFor })');

test('guideFor busca por nombre sin importar tildes ni mayúsculas', () => {
  assert.equal(guideFor(' SENTADILLA ').name, 'Sentadilla');
});

test('los 12 ejercicios de fábrica tienen guía', () => {
  const names = ['Press banca', 'Sentadilla', 'Peso muerto', 'Press militar', 'Remo con barra',
    'Dominadas', 'Jalón al pecho', 'Prensa', 'Hip thrust', 'Curl de bíceps',
    'Extensión de tríceps', 'Elevaciones laterales'];
  assert.deepEqual(names.filter(n => !guideFor(n)), []);
  assert.equal(GUIDES.length, 12);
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
      const k = p.scale ?? 1;
      for (const [x, y] of Object.values(p.joints)) {
        const px = 100 + (x - 100) * k, py = 187 + (y - 187) * k;
        assert.ok(px >= 0 && px <= 200 && py >= 0 && py <= 200, `${p.label}: ${px},${py}`);
      }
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

test('la prensa termina volviendo a poner los seguros', () => {
  assert.match(guideFor('Prensa').steps.at(-1), /seguros/);
});
