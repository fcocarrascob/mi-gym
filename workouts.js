'use strict';

/* =========================================================
   Repetir entrenamientos y rutinas: solo datos, sin pantalla.
   Una rutina guarda ejercicios y cantidad de series, no pesos.
   ========================================================= */

const normName = text => String(text).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();

// Los datos y respaldos anteriores a las rutinas no traen la lista.
function withRoutines(db) {
  db.routines = Array.isArray(db.routines) ? db.routines.filter(r => r && Array.isArray(r.items)) : [];
  return db;
}

const itemsFromSession = sess => sess.entries.map(e => ({ exerciseId: e.exerciseId, sets: e.sets.length }));

function startFrom(db, items, id, nowIso) {
  if (db.sessions.some(x => !x.end)) return 'active';
  const entries = items
    .filter(it => db.exercises.some(e => e.id === it.exerciseId))
    .map(it => ({
      exerciseId: it.exerciseId,
      sets: Array.from({ length: Math.max(1, it.sets) }, () => ({ kg: '', reps: '', done: false })),
    }));
  if (!entries.length) return 'empty';
  db.sessions.push({ id, start: nowIso, end: null, entries });
  return 'ok';
}

const findRoutine = (db, name) => db.routines.find(r => normName(r.name) === normName(name));

function putRoutine(db, name, items, id) {
  const clean = name.trim();
  if (!clean) return null;
  let routine = findRoutine(db, clean);
  if (!routine) db.routines.push(routine = { id });
  return Object.assign(routine, { name: clean, items });
}

function renameRoutine(db, routine, name) {
  const clean = name.trim();
  if (!clean) return 'empty';
  const other = findRoutine(db, clean);
  if (other && other !== routine) return 'taken';
  routine.name = clean;
  return 'ok';
}
