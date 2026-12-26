'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const load = require('./load.js');

// Navegador mínimo: lo justo para que app.js arranque.
function browser(stored) {
  const store = new Map(Object.entries(stored));
  const seen = { registered: 0, screen: '' };
  const element = () => new Proxy(function () {}, {
    get: (t, k) => k === Symbol.toPrimitive ? () => '' : k === 'classList' ? { toggle() {}, add() {}, remove() {} } : element(),
    set: (t, k, v) => { if (k === 'textContent') seen.screen += v; return true; },
    apply: () => element(),
  });
  const globals = {
    localStorage: { getItem: k => store.get(k) ?? null, setItem: (k, v) => store.set(k, v) },
    document: {
      getElementById: element, createElement: element, createElementNS: element,
      querySelectorAll: () => [], body: element(),
    },
    navigator: { serviceWorker: { register: () => { seen.registered++; return Promise.resolve(); } } },
    Node: class {}, setInterval() {}, setTimeout() {}, clearTimeout() {},
  };
  globals.window = { addEventListener() {}, scrollTo() {} };
  return { globals, store, seen };
}

const saved = JSON.stringify({
  version: 1, settings: { restSec: 90 }, exercises: [{ id: 'a', name: 'Sentadilla' }], rest: null,
  sessions: [{ id: 's', start: '2026-12-20T10:00:00Z', end: '2026-12-20T11:00:00Z', entries: [{ exerciseId: 'a', sets: [{ kg: 80, reps: 5 }] }] }],
});

for (const [missing, files] of [
  ['workouts.js', ['exercises.js', 'guides.js', 'app.js']],
  ['exercises.js', ['workouts.js', 'guides.js', 'app.js']],
  ['guides.js', ['workouts.js', 'exercises.js', 'app.js']],
]) {
  test(`actualización a medias, sin ${missing}: avisa, no parte de cero y pide la versión nueva`, () => {
    const b = browser({ 'gym.v1': saved });
    assert.throws(() => load(files, 'startSession()', b.globals), /incompleta/);
    assert.equal(b.store.get('gym.v1'), saved);
    assert.match(b.seen.screen, /Actualización incompleta/);
    assert.equal(b.seen.registered, 1);
  });
}

test('con todos los archivos conserva los datos anteriores a las rutinas', () => {
  const b = browser({ 'gym.v1': saved });
  const db = load(['workouts.js', 'exercises.js', 'guides.js', 'app.js'], 'save(); db', b.globals);
  assert.equal(db.exercises.find(e => e.id === 'a').type, 'weight');
  assert.equal(db.exercises.length, 20);
  assert.equal(db.sessions.length, 1);
  assert.equal(JSON.parse(b.store.get('gym.v1')).sessions[0].id, 's');
});

test('datos dañados: parte de cero', () => {
  const b = browser({ 'gym.v1': '{roto' });
  assert.equal(load(['workouts.js', 'exercises.js', 'guides.js', 'app.js'], 'db.sessions.length', b.globals), 0);
});

test('el eje de repeticiones y segundos usa enteros y no baja de cero', () => {
  const ticks = expr => Array.from(load(['workouts.js', 'exercises.js', 'guides.js', 'app.js'], expr, browser({}).globals));
  assert.deepEqual(ticks('niceTicks(8, 9, 1)'), [8, 9]);
  assert.equal(ticks('niceTicks(0, 0, 1)')[0], 0);
  assert.ok(ticks('niceTicks(80, 81)').some(v => !Number.isInteger(v)));
});

test('exercises.js no choca con el app.js publicado antes de que existiera', () => {
  // Una actualización a medias puede juntarlos; ese app.js declara estos nombres.
  assert.doesNotThrow(() => load(['workouts.js', 'exercises.js', 'guides.js'],
    'const nf = 1, fmt = 1, fmtSets = 1, e1rm = 1, volumeOf = 1, METRICS = 1;'));
});

test('index.html explica qué hacer si la app no llega a arrancar', () => {
  const html = require('node:fs').readFileSync(require('node:path').join(__dirname, '..', 'index.html'), 'utf8');
  assert.match(html, /<main id="app">[\s\S]*datos siguen guardados[\s\S]*<\/main>/);
});
