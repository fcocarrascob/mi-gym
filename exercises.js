'use strict';

/* =========================================================
   Tipos de ejercicio: qué se anota y cómo se mide el avance.
   En las series, `reps` son repeticiones o segundos según el
   tipo, y `kg` es el peso o el lastre.

   Todo queda dentro de `Ex`: si una actualización a medias junta
   este archivo con un app.js antiguo, sus nombres no chocan.
   ========================================================= */

const Ex = (() => {
  const TYPES = {
    weight: { cat: 'gym', label: 'Con pesas', hint: 'kg y repeticiones', kg: 'kg', count: 'Reps', missing: 'Anota las repeticiones primero' },
    reps: { cat: 'body', label: 'Peso propio, por repeticiones', hint: 'Repeticiones y lastre opcional', kg: 'Lastre kg', count: 'Reps', missing: 'Anota las repeticiones primero' },
    time: { cat: 'body', label: 'Peso propio, por tiempo', hint: 'Segundos y lastre opcional', kg: 'Lastre kg', count: 'Seg', missing: 'Anota los segundos primero' },
  };
  const CATEGORIES = { all: 'Todos', body: 'Peso propio', gym: 'Gimnasio' };

  const CATALOG = [
    ['Press banca', 'weight'], ['Sentadilla', 'weight'], ['Peso muerto', 'weight'], ['Press militar', 'weight'],
    ['Remo con barra', 'weight'], ['Dominadas', 'reps'], ['Jalón al pecho', 'weight'], ['Prensa', 'weight'],
    ['Hip thrust', 'weight'], ['Curl de bíceps', 'weight'], ['Extensión de tríceps', 'weight'],
    ['Elevaciones laterales', 'weight'],
    ['Flexiones', 'reps'], ['Fondos en paralelas', 'reps'], ['Sentadilla sin peso', 'reps'], ['Zancadas', 'reps'],
    ['Plancha', 'time'], ['Puente de glúteos', 'reps'], ['Elevación de piernas', 'reps'], ['Remo invertido', 'reps'],
  ];
  const CATALOG_VERSION = 2;

  // Completa los datos anteriores a los tipos y agrega, una sola vez, los ejercicios nuevos.
  function withExercises(db, newId) {
    const known = new Map(CATALOG.map(([name, type]) => [normName(name), type]));
    for (const e of db.exercises) {
      if (!Object.keys(TYPES).includes(e.type)) e.type = known.get(normName(e.name)) ?? 'weight';
    }
    if (!(db.catalog >= CATALOG_VERSION)) {
      const have = new Set(db.exercises.map(e => normName(e.name)));
      for (const [name, type] of CATALOG) {
        if (!have.has(normName(name))) db.exercises.push({ id: newId(), name, type });
      }
      db.catalog = CATALOG_VERSION;
    }
    return db;
  }

  /* ---------- formato ---------- */
  const nf = new Intl.NumberFormat('es', { maximumFractionDigits: 1 });
  const fmt = n => nf.format(n);

  const FORMAT = {
    weight: st => `${fmt(st.kg)}×${st.reps}`,
    reps: st => `${st.reps} reps${st.kg ? ` +${fmt(st.kg)} kg` : ''}`,
    time: st => `${st.reps} s${st.kg ? ` +${fmt(st.kg)} kg` : ''}`,
  };
  const fmtSets = (sets, type) => sets.map(FORMAT[type]).join(', ');

  /* ---------- medidas ---------- */
  const e1rm = (kg, reps) => kg * (1 + reps / 30); // fórmula de Epley
  const best = (sets, f) => Math.max(...sets.map(f));
  const total = (sets, f) => sets.reduce((t, st) => t + f(st), 0);

  const METRICS = {
    weight: {
      max: { label: 'Peso máx.', title: 'Peso máximo por sesión', unit: 'kg', of: sets => best(sets, st => st.kg) },
      e1rm: { label: '1RM est.', title: '1RM estimado (Epley)', unit: 'kg', of: sets => best(sets, st => e1rm(st.kg, st.reps)) },
      vol: { label: 'Volumen', title: 'Volumen por sesión (kg × reps)', unit: 'kg', of: sets => total(sets, st => st.kg * st.reps) },
    },
    reps: {
      best: { label: 'Mejor serie', title: 'Más repeticiones en una serie', unit: 'reps', of: sets => best(sets, st => st.reps) },
      total: { label: 'Total', title: 'Repeticiones por sesión', unit: 'reps', of: sets => total(sets, st => st.reps) },
      load: { label: 'Lastre máx.', title: 'Lastre máximo por sesión', unit: 'kg', of: sets => best(sets, st => st.kg) },
    },
    time: {
      best: { label: 'Mejor serie', title: 'Serie más larga', unit: 's', of: sets => best(sets, st => st.reps) },
      total: { label: 'Total', title: 'Segundos por sesión', unit: 's', of: sets => total(sets, st => st.reps) },
    },
  };

  const volumeOf = (sess, typeOf) => sess.entries
    .filter(e => typeOf(e.exerciseId) !== 'time')
    .reduce((t, e) => t + total(e.sets, st => st.kg * st.reps), 0);

  function summaryOf(sess, typeOf) {
    const kg = volumeOf(sess, typeOf);
    if (kg > 0) return `${fmt(kg)} kg`;
    const n = sess.entries.reduce((t, e) => t + e.sets.length, 0);
    return `${n} ${n === 1 ? 'serie' : 'series'}`;
  }

  return { TYPES, CATEGORIES, CATALOG, withExercises, fmt, fmtSets, METRICS, volumeOf, summaryOf };
})();
