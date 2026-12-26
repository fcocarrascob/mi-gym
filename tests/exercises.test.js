'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const load = require('./load.js');

const { TYPES, CATALOG, withExercises, fmtSets, METRICS, volumeOf, summaryOf } = load(
  ['workouts.js', 'exercises.js'],
  '({ TYPES, CATALOG, withExercises, fmtSets, METRICS, volumeOf, summaryOf })');

const ids = () => { let n = 0; return () => `n${++n}`; };
const byName = (db, name) => db.exercises.filter(e => e.name === name);

test('datos anteriores: conservan ids y toman el tipo del catálogo o Con pesas', () => {
  const db = withExercises({ exercises: [
    { id: 'a', name: 'Dominadas' }, { id: 'b', name: 'Sentadilla' }, { id: 'c', name: 'Mi máquina' }, { id: 'd', name: 'Otro', type: 'raro' },
  ] }, ids());
  assert.deepEqual(['a', 'b', 'c', 'd'].map(id => db.exercises.find(e => e.id === id).type), ['reps', 'weight', 'weight', 'weight']);
});

test('los ejercicios nuevos se agregan una sola vez', () => {
  const db = withExercises({ exercises: [{ id: 'a', name: 'Dominadas' }] }, ids());
  assert.equal(db.exercises.length, CATALOG.length);
  const before = JSON.stringify(db);
  assert.equal(JSON.stringify(withExercises(db, ids())), before);
});

test('no duplica un ejercicio que el usuario ya había creado', () => {
  const db = withExercises({ exercises: [{ id: 'mia', name: 'plancha ' }] }, ids());
  assert.equal(byName(db, 'Plancha').length, 0);
  assert.equal(db.exercises.find(e => e.id === 'mia').type, 'time');
});

test('respeta el tipo elegido por el usuario', () => {
  const db = withExercises({ exercises: [{ id: 'x', name: 'Burpees', type: 'reps' }] }, ids());
  assert.equal(db.exercises.find(e => e.id === 'x').type, 'reps');
});

test('el catálogo solo usa tipos conocidos', () => {
  assert.equal(CATALOG.length, 20);
  for (const [, type] of CATALOG) assert.ok(TYPES[type]);
});

test('formato de las series según el tipo', () => {
  assert.equal(fmtSets([{ kg: 80, reps: 8 }, { kg: 82.5, reps: 6 }], 'weight'), '80×8, 82,5×6');
  assert.equal(fmtSets([{ kg: 0, reps: 12 }, { kg: 5, reps: 10 }], 'reps'), '12 reps, 10 reps +5 kg');
  assert.equal(fmtSets([{ kg: 0, reps: 45 }], 'time'), '45 s');
});

test('métricas por tipo', () => {
  const sets = [{ kg: 5, reps: 10 }, { kg: 0, reps: 12 }];
  const all = type => Object.fromEntries(Object.entries(METRICS[type]).map(([k, m]) => [k, m.of(sets)]));
  assert.deepEqual(all('reps'), { best: 12, total: 22, load: 5 });
  assert.deepEqual(all('time'), { best: 12, total: 22 });
  assert.equal(METRICS.weight.max.of(sets), 5);
  assert.equal(METRICS.weight.vol.of(sets), 50);
});

test('el volumen no cuenta los ejercicios por tiempo y nunca muestra 0 kg', () => {
  const types = { p: 'time', d: 'reps', s: 'weight' };
  const typeOf = id => types[id] ?? 'weight';
  const sess = (...entries) => ({ entries: entries.map(([exerciseId, ...sets]) => ({ exerciseId, sets })) });
  const mixed = sess(['p', { kg: 10, reps: 60 }], ['s', { kg: 100, reps: 5 }], ['zz', { kg: 10, reps: 1 }]);
  assert.equal(volumeOf(mixed, typeOf), 510);
  assert.equal(summaryOf(mixed, typeOf), '510 kg');
  assert.equal(summaryOf(sess(['d', { kg: 0, reps: 9 }, { kg: 0, reps: 8 }], ['p', { kg: 0, reps: 40 }]), typeOf), '3 series');
  assert.equal(summaryOf(sess(['d', { kg: 0, reps: 9 }]), typeOf), '1 serie');
});
