'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const load = require('./load.js');

const { normName, withRoutines, itemsFromSession, startFrom, findRoutine, putRoutine, renameRoutine } = load(
  ['workouts.js'],
  '({ normName, withRoutines, itemsFromSession, startFrom, findRoutine, putRoutine, renameRoutine })');

// Los objetos vienen de otro contexto de vm: se comparan por contenido.
const eq = (a, b) => assert.equal(JSON.stringify(a), JSON.stringify(b));
const mk = () => ({ exercises: [{ id: 'a' }, { id: 'b' }], sessions: [], routines: [] });

test('normName ignora tildes, mayúsculas y espacios de los extremos', () => {
  assert.equal(normName('  Jalón al PECHO '), 'jalon al pecho');
});

test('withRoutines acepta datos sin rutinas o con un valor dañado', () => {
  eq(withRoutines({}).routines, []);
  eq(withRoutines({ routines: 'x' }).routines, []);
  eq(withRoutines({ routines: [null, { id: 'r' }] }).routines, []);
});

test('withRoutines conserva las rutinas existentes', () => {
  const routines = [{ id: 'r', name: 'Pierna', items: [{ exerciseId: 'a', sets: 2 }] }];
  eq(withRoutines({ routines }).routines, routines);
});

test('itemsFromSession conserva el orden y la cantidad de series', () => {
  eq(itemsFromSession({ entries: [{ exerciseId: 'b', sets: [{}, {}] }, { exerciseId: 'a', sets: [{}] }] }),
    [{ exerciseId: 'b', sets: 2 }, { exerciseId: 'a', sets: 1 }]);
});

test('startFrom crea series vacías y omite ejercicios inexistentes', () => {
  const db = mk();
  assert.equal(startFrom(db, [{ exerciseId: 'a', sets: 2 }, { exerciseId: 'zz', sets: 1 }], 's1', 'T'), 'ok');
  eq(db.sessions, [{ id: 's1', start: 'T', end: null, entries: [{ exerciseId: 'a',
    sets: [{ kg: '', reps: '', done: false }, { kg: '', reps: '', done: false }] }] }]);
});

test('startFrom no toca un entrenamiento en curso', () => {
  const db = mk();
  startFrom(db, [{ exerciseId: 'a', sets: 1 }], 's1', 'T');
  const before = JSON.stringify(db);
  assert.equal(startFrom(db, [{ exerciseId: 'b', sets: 1 }], 's2', 'T'), 'active');
  assert.equal(JSON.stringify(db), before);
});

test('startFrom no crea sesión si no queda ningún ejercicio', () => {
  const db = mk();
  assert.equal(startFrom(db, [{ exerciseId: 'zz', sets: 1 }], 's', 'T'), 'empty');
  eq(db.sessions, []);
});

test('putRoutine rechaza un nombre vacío', () => {
  const db = mk();
  assert.equal(putRoutine(db, '  ', [], 'r0'), null);
  eq(db.routines, []);
});

test('putRoutine reemplaza la del mismo nombre y conserva su id', () => {
  const db = mk();
  putRoutine(db, 'Día de pierna', [{ exerciseId: 'a', sets: 1 }], 'r1');
  putRoutine(db, ' dia de PIERNA ', [{ exerciseId: 'b', sets: 3 }], 'r2');
  eq(db.routines, [{ id: 'r1', name: 'dia de PIERNA', items: [{ exerciseId: 'b', sets: 3 }] }]);
  assert.equal(findRoutine(db, 'DÍA DE PIERNA').id, 'r1');
  assert.equal(findRoutine(db, 'otra'), undefined);
});

test('renameRoutine rechaza nombres vacíos o usados y permite corregir el propio', () => {
  const db = mk();
  const a = putRoutine(db, 'dia de pierna', [], 'r1');
  const b = putRoutine(db, 'Empuje', [], 'r2');
  assert.equal(renameRoutine(db, b, 'Día de pierna'), 'taken');
  assert.equal(renameRoutine(db, b, ' '), 'empty');
  assert.equal(b.name, 'Empuje');
  assert.equal(renameRoutine(db, a, ' Día de pierna '), 'ok');
  assert.equal(a.name, 'Día de pierna');
});
