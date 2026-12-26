'use strict';

// Si una actualización quedó a medias y falta un archivo, no se sigue: abrir la app
// como vacía haría que el próximo guardado borrara el historial.
if (typeof withRoutines !== 'function' || typeof Ex !== 'object' || typeof guideFor !== 'function') {
  document.getElementById('app').textContent =
    'Actualización incompleta. Tus datos siguen guardados: conéctate a internet y vuelve a abrir la app.';
  navigator.serviceWorker?.register('sw.js').catch(() => {});
  throw new Error('Actualización incompleta: falta workouts.js, exercises.js o guides.js');
}

const { TYPES, CATEGORIES, withExercises, fmt, fmtSets, METRICS, volumeOf, summaryOf } = Ex;

/* =========================================================
   Datos: todo vive en localStorage, en el propio teléfono.
   ========================================================= */
const KEY = 'gym.v1';

const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);

function freshDb() {
  return withExercises({
    version: 1,
    settings: { restSec: 90 },
    exercises: [],
    sessions: [],
    routines: [],
    rest: null,
  }, uid);
}

function load() {
  let d = null;
  try { d = JSON.parse(localStorage.getItem(KEY)); } catch { /* datos dañados: se parte de cero */ }
  return isValidDb(d) ? upgrade(d) : freshDb();
}

// Completa lo que no traen los datos o respaldos de versiones anteriores.
const upgrade = d => withExercises(withRoutines(d), uid);

function isValidDb(d) {
  return d && d.version === 1 && Array.isArray(d.exercises) && Array.isArray(d.sessions) && d.settings;
}

let db = load();
const save = () => localStorage.setItem(KEY, JSON.stringify(db));

const ui = { view: 'train', openHistory: null, progressEx: null, metric: 'max', cat: 'all', showTable: false };

/* ---------- consultas ---------- */
const exById = id => db.exercises.find(e => e.id === id);
const typeOf = id => exById(id)?.type ?? 'weight';
const activeSession = () => db.sessions.find(s => !s.end);
const finishedSessions = () => db.sessions.filter(s => s.end).sort((a, b) => b.start.localeCompare(a.start));

function lastPerformance(exerciseId) {
  for (const s of finishedSessions()) {
    const entry = s.entries.find(e => e.exerciseId === exerciseId);
    if (entry && entry.sets.length) return { date: s.start, sets: entry.sets };
  }
  return null;
}

/* ---------- formato ---------- */
const parseNum = v => {
  const n = parseFloat(String(v).replace(',', '.'));
  return Number.isFinite(n) ? n : NaN;
};
const fmtDate = iso => new Date(iso).toLocaleDateString('es', { weekday: 'short', day: 'numeric', month: 'short' });
const fmtShort = iso => new Date(iso).toLocaleDateString('es', { day: 'numeric', month: 'short' });
const mmss = sec => `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}`;
function hms(ms) {
  const t = Math.max(0, Math.floor(ms / 1000));
  const h = Math.floor(t / 3600), m = Math.floor((t % 3600) / 60), s = t % 60;
  return (h ? `${h}:${String(m).padStart(2, '0')}` : `${m}`) + `:${String(s).padStart(2, '0')}`;
}
const minutes = s => Math.max(1, Math.round((new Date(s.end) - new Date(s.start)) / 60000));

/* =========================================================
   Mini helpers de DOM (sin innerHTML: el texto del usuario
   nunca se interpreta como HTML)
   ========================================================= */
function h(tag, attrs, ...kids) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs || {})) {
    if (v == null || v === false) continue;
    if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
    else if (k === 'class') el.className = v;
    else el.setAttribute(k, v === true ? '' : v);
  }
  for (const c of kids.flat(Infinity)) {
    if (c != null && c !== false) el.append(c instanceof Node ? c : String(c));
  }
  return el;
}
const SVG_NS = 'http://www.w3.org/2000/svg';
function s(tag, attrs, ...kids) {
  const el = document.createElementNS(SVG_NS, tag);
  for (const [k, v] of Object.entries(attrs || {})) if (v != null) el.setAttribute(k, v);
  for (const c of kids.flat()) if (c != null) el.append(c instanceof Node ? c : String(c));
  return el;
}

const $app = document.getElementById('app');

function toast(msg, ms = 2200) {
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.hidden = false;
  clearTimeout(toast.timer);
  toast.timer = setTimeout(() => { t.hidden = true; }, ms);
}

function openSheet(content) {
  const overlay = h('div', { class: 'overlay', onclick: e => { if (e.target === overlay) close(); } },
    h('div', { class: 'sheet', role: 'dialog', 'aria-modal': 'true' }, content));
  function close() { overlay.remove(); }
  document.body.append(overlay);
  return close;
}

function confirmDialog(message, okLabel, onOk, danger = false) {
  const close = openSheet([
    h('p', { class: 'dialog-msg' }, message),
    h('button', { class: `btn ${danger ? 'danger' : 'primary'}`, onclick: () => { close(); onOk(); } }, okLabel),
    h('button', { class: 'btn', onclick: () => close() }, 'Cancelar'),
  ]);
}

// Pide un nombre. onSave(nombre) devuelve true si el panel debe cerrarse.
function openNameSheet(title, initial, onSave) {
  const input = h('input', {
    type: 'text', class: 'name-input', maxlength: 60, enterkeyhint: 'done', autocomplete: 'off',
    'aria-label': 'Nombre', placeholder: 'Por ejemplo, Día de pierna', value: initial,
  });
  const form = h('form', { onsubmit: e => { e.preventDefault(); if (onSave(input.value)) close(); } },
    h('h2', {}, title),
    input,
    h('button', { class: 'btn primary', type: 'submit' }, 'Guardar'),
    h('button', { class: 'btn', type: 'button', onclick: () => close() }, 'Cancelar'));
  const close = openSheet(form);
  input.focus();
}

// Elige entre los tres tipos de ejercicio.
function openTypeSheet(title, current, onPick) {
  const close = openSheet([
    h('h2', {}, title),
    h('p', { class: 'muted type-note' }, '¿Cómo lo vas a anotar?'),
    Object.entries(TYPES).map(([type, t]) => h('button', {
      class: 'btn type-option', 'aria-pressed': String(type === current),
      onclick: () => { close(); onPick(type); },
    }, h('span', {}, t.label), h('small', {}, t.hint))),
    h('button', { class: 'btn ghost', onclick: () => close() }, 'Cancelar'),
  ]);
}

// Los de fábrica muestran su guía (ⓘ); los propios, el menú para cambiar el tipo (⋯).
function exerciseButton(ex, onChange) {
  if (!ex) return null;
  if (!guideFor(ex.name)) {
    return h('button', {
      class: 'icon-btn guide-btn', 'aria-label': `Cambiar tipo de ${ex.name}`,
      onclick: () => openTypeSheet(ex.name, ex.type, type => { ex.type = type; save(); onChange(); }),
    }, '⋯');
  }
  return h('button', { class: 'icon-btn guide-btn', 'aria-label': `Cómo se hace: ${ex.name}`, onclick: () => openGuide(ex) }, 'ⓘ');
}

// Ficha con esquema y pasos.
function openGuide(ex) {
  const g = guideFor(ex.name);
  const close = openSheet([
    h('div', { class: 'ex-head' },
      h('h2', {}, ex.name),
      h('button', { class: 'icon-btn guide-btn', 'aria-label': 'Cerrar', onclick: () => close() }, '✕')),
    h('div', { class: 'guide' },
      h('div', { class: 'poses' }, g.poses.map((p, i) =>
        h('figure', {}, drawPose(p), h('figcaption', {}, `${i + 1}. ${p.label}`)))),
      h('p', { class: 'muted' }, `Músculos: ${g.muscles.join(', ')}`),
      h('ol', {}, g.steps.map(t => h('li', {}, t))),
      h('p', { class: 'mistake' }, h('b', {}, 'Error común: '), g.mistake),
      h('p', { class: 'muted guide-note' }, 'Orientación general de técnica. No reemplaza a un entrenador.')),
  ]);
}

/* =========================================================
   Render
   ========================================================= */
function render() {
  const views = { train: viewTrain, history: viewHistory, progress: viewProgress, settings: viewSettings };
  $app.replaceChildren(views[ui.view]());
  document.querySelectorAll('.tab').forEach(b => {
    if (b.dataset.view === ui.view) b.setAttribute('aria-current', 'page');
    else b.removeAttribute('aria-current');
  });
  updateRestBar();
}

document.querySelectorAll('.tab').forEach(b => b.addEventListener('click', () => {
  ui.view = b.dataset.view;
  render();
  window.scrollTo(0, 0);
}));

/* ---------------- Entrenar ---------------- */
function viewTrain() {
  const sess = activeSession();
  if (!sess) {
    const last = finishedSessions()[0];
    return h('section', {},
      h('h1', {}, 'Entrenar'),
      h('button', { class: 'btn primary big', onclick: startSession }, 'Empezar entrenamiento'),
      db.routines.length ? [h('h2', {}, 'Rutinas'), db.routines.map(routineRow)] : null,
      last
        ? h('div', { class: 'card' },
            h('div', { class: 'muted' }, 'Último entrenamiento'),
            h('div', { class: 'hist-date' }, fmtDate(last.start)),
            h('div', { class: 'hist-ex' }, last.entries.map(e => exById(e.exerciseId)?.name ?? '—').join(' · ')),
            h('button', { class: 'btn small card-action', onclick: () => beginFrom(itemsFromSession(last)) }, 'Repetir'))
        : h('p', { class: 'hint' }, 'Aún no hay entrenamientos guardados. Toca «Empezar» al llegar al gym.'));
  }

  return h('section', {},
    h('div', { class: 'session-head' },
      h('h1', {}, 'En curso'),
      h('span', { class: 'clock', id: 'clock' }, hms(Date.now() - new Date(sess.start)))),
    sess.entries.map(entry => exerciseCard(sess, entry)),
    h('button', { class: 'btn', onclick: () => openPicker(sess) }, '+ Agregar ejercicio'),
    h('button', { class: 'btn primary', onclick: () => finishSession(sess) }, 'Terminar entrenamiento'),
    h('button', {
      class: 'btn danger',
      onclick: () => confirmDialog('¿Descartar este entrenamiento? Se pierde todo lo anotado hoy.', 'Descartar', () => {
        db.sessions = db.sessions.filter(x => x !== sess);
        db.rest = null;
        save(); render();
      }, true),
    }, 'Descartar'));
}

const exNames = items => items.map(it => exById(it.exerciseId)?.name ?? '—').join(' · ');

function routineRow(r) {
  return h('div', { class: 'card routine' },
    h('button', { class: 'routine-start', onclick: () => beginFrom(r.items) },
      h('span', { class: 'routine-name' }, r.name),
      h('span', { class: 'hist-ex' }, exNames(r.items))),
    h('button', { class: 'icon-btn routine-more', 'aria-label': `Opciones de ${r.name}`, onclick: () => openRoutineMenu(r) }, '⋯'));
}

function openRoutineMenu(r) {
  const close = openSheet([
    h('h2', {}, r.name),
    h('button', { class: 'btn', onclick: () => { close(); renameRoutineSheet(r); } }, 'Renombrar'),
    h('button', {
      class: 'btn danger',
      onclick: () => {
        close();
        confirmDialog(`¿Borrar la rutina «${r.name}»? Tu historial no cambia.`, 'Borrar', () => {
          db.routines = db.routines.filter(x => x !== r);
          save(); render();
        }, true);
      },
    }, 'Borrar'),
    h('button', { class: 'btn', onclick: () => close() }, 'Cancelar'),
  ]);
}

function renameRoutineSheet(r) {
  openNameSheet('Renombrar rutina', r.name, name => {
    const result = renameRoutine(db, r, name);
    if (result === 'empty') { toast('Escribe un nombre'); return false; }
    if (result === 'taken') { toast('Ya hay una rutina con ese nombre'); return false; }
    save(); render();
    return true;
  });
}

function saveAsRoutine(sess) {
  openNameSheet('Guardar como rutina', '', name => {
    if (!name.trim()) { toast('Escribe un nombre'); return false; }
    const store = () => {
      putRoutine(db, name, itemsFromSession(sess), uid());
      save(); render();
      toast('Rutina guardada');
    };
    const existing = findRoutine(db, name);
    if (existing) confirmDialog(`Ya existe la rutina «${existing.name}». ¿Reemplazarla?`, 'Reemplazar', store);
    else store();
    return true;
  });
}

function startSession() {
  db.sessions.push({ id: uid(), start: new Date().toISOString(), end: null, entries: [] });
  save();
  askPersist();
  render();
  openPicker(activeSession());
}

// Pide a Safari que no borre los datos por falta de uso.
function askPersist() {
  navigator.storage?.persist?.().catch(() => {});
}

// Empieza un entrenamiento con los ejercicios de otro (o de una rutina).
// Las series van vacías: los valores de la última vez se ven en gris.
function beginFrom(items) {
  const result = startFrom(db, items, uid(), new Date().toISOString());
  if (result === 'active') { toast('Ya tienes un entrenamiento en curso'); return; }
  if (result === 'empty') { toast('Esos ejercicios ya no existen'); return; }
  save();
  askPersist();
  ui.view = 'train';
  render();
  window.scrollTo(0, 0);
}

function exerciseCard(sess, entry) {
  const ex = exById(entry.exerciseId);
  const last = lastPerformance(entry.exerciseId);
  const name = ex?.name ?? 'Ejercicio';
  const type = typeOf(entry.exerciseId);
  return h('div', { class: 'card' },
    h('div', { class: 'ex-head' },
      h('h3', {}, name),
      exerciseButton(ex, render),
      h('button', {
        class: 'icon-btn', 'aria-label': `Quitar ${name}`,
        onclick: () => confirmDialog(`¿Quitar ${name} del entrenamiento?`, 'Quitar', () => {
          sess.entries = sess.entries.filter(e => e !== entry);
          save(); render();
        }, true),
      }, '✕')),
    h('p', { class: 'last' }, last ? `Última vez (${fmtShort(last.date)}): ${fmtSets(last.sets, type)}` : 'Primera vez con este ejercicio'),
    h('div', { class: 'set-row head' }, h('span', {}, '#'), h('span', {}, TYPES[type].kg), h('span', {}, TYPES[type].count), h('span', {}), h('span', {})),
    entry.sets.map((set, i) => setRow(entry, set, i, last, TYPES[type])),
    h('button', { class: 'btn ghost', onclick: () => addSet(entry) }, '+ Serie'));
}

function setRow(entry, set, i, last, type) {
  const prev = last ? (last.sets[i] ?? last.sets[last.sets.length - 1]) : null;
  const kg = h('input', {
    type: 'text', inputmode: 'decimal', enterkeyhint: 'next', 'aria-label': `Serie ${i + 1}, ${type.kg}`,
    value: set.kg, placeholder: prev ? fmt(prev.kg) : '0',
    oninput: e => { set.kg = e.target.value; save(); },
  });
  const reps = h('input', {
    type: 'text', inputmode: 'numeric', enterkeyhint: 'done', 'aria-label': `Serie ${i + 1}, ${type.count}`,
    value: set.reps, placeholder: prev ? String(prev.reps) : '—',
    oninput: e => { set.reps = e.target.value; save(); },
  });
  return h('div', { class: `set-row${set.done ? ' done' : ''}` },
    h('span', { class: 'set-num' }, i + 1),
    kg, reps,
    h('button', {
      class: 'check', 'aria-pressed': String(!!set.done), 'aria-label': `Marcar serie ${i + 1} como hecha`,
      onclick: () => toggleDone(set, prev, type),
    }, '✓'),
    h('button', {
      class: 'del-set', 'aria-label': `Borrar serie ${i + 1}`,
      onclick: () => { entry.sets.splice(i, 1); save(); render(); },
    }, '✕'));
}

function toggleDone(set, prev, type) {
  if (set.done) { set.done = false; save(); render(); return; }
  // Si dejó el campo vacío, se usa lo de la vez anterior (lo que se ve en gris).
  if (set.kg === '' && prev) set.kg = String(prev.kg);
  if (set.reps === '' && prev) set.reps = String(prev.reps);
  const reps = parseInt(set.reps, 10);
  if (!(reps > 0)) { toast(type.missing); return; }
  if (set.kg !== '' && Number.isNaN(parseNum(set.kg))) { toast('El peso no es un número'); return; }
  set.done = true;
  save();
  startRest(db.settings.restSec);
  render();
}

function addSet(entry) {
  const p = entry.sets[entry.sets.length - 1];
  entry.sets.push({ kg: p ? p.kg : '', reps: p ? p.reps : '', done: false });
  save(); render();
}

function openPicker(sess) {
  const search = h('input', { type: 'search', placeholder: 'Buscar o crear ejercicio', 'aria-label': 'Buscar ejercicio' });
  const list = h('div', { class: 'pick-list' });
  const filter = h('div', { class: 'segmented pick-filter', role: 'group', 'aria-label': 'Categoría' },
    Object.entries(CATEGORIES).map(([cat, label]) => h('button', {
      'data-cat': cat, onclick: () => { ui.cat = cat; search.value = ''; fill(); },
    }, label)));
  const close = openSheet([h('h2', {}, 'Agregar ejercicio'), search, filter, list]);

  const add = ex => {
    sess.entries.push({ exerciseId: ex.id, sets: [{ kg: '', reps: '', done: false }] });
    save(); close(); render();
  };

  function fill() {
    const q = search.value.trim();
    // Al escribir se busca en todo, para no duplicar algo que está en la otra categoría.
    const cat = q ? 'all' : ui.cat;
    filter.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.cat === cat)));
    const inSession = new Set(sess.entries.map(e => e.exerciseId));
    // Los más usados primero.
    const uses = {};
    for (const se of db.sessions) for (const e of se.entries) uses[e.exerciseId] = (uses[e.exerciseId] || 0) + 1;
    const matches = db.exercises
      .filter(e => !inSession.has(e.id) && (cat === 'all' || TYPES[e.type].cat === cat) && normName(e.name).includes(normName(q)))
      .sort((a, b) => (uses[b.id] || 0) - (uses[a.id] || 0) || a.name.localeCompare(b.name, 'es'));
    const exact = db.exercises.some(e => normName(e.name) === normName(q));
    const create = q && !exact ? h('button', {
      class: 'pick-item create',
      onclick: () => openTypeSheet(q, null, type => { const ex = { id: uid(), name: q, type }; db.exercises.push(ex); add(ex); }),
    }, `+ Crear «${q}»`) : null;
    list.replaceChildren(
      ...[create, ...matches.map(ex => h('div', { class: 'pick-row' },
        h('button', { class: 'pick-item', onclick: () => add(ex) }, ex.name), exerciseButton(ex, fill)))].filter(Boolean));
  }
  search.addEventListener('input', fill);
  fill();
}

function finishSession(sess) {
  confirmDialog('¿Terminar y guardar el entrenamiento?', 'Terminar', () => {
    // Se guarda toda serie con repeticiones anotadas, aunque no se haya marcado ✓.
    for (const e of sess.entries) {
      e.sets = e.sets
        .filter(st => parseInt(st.reps, 10) > 0)
        .map(st => ({ kg: parseNum(st.kg) || 0, reps: parseInt(st.reps, 10) }));
    }
    sess.entries = sess.entries.filter(e => e.sets.length);
    db.rest = null;
    if (!sess.entries.length) {
      db.sessions = db.sessions.filter(x => x !== sess);
      save(); render();
      toast('No había series anotadas: no se guardó nada');
      return;
    }
    sess.end = new Date().toISOString();
    save();
    ui.view = 'history';
    ui.openHistory = sess.id;
    render();
    toast(`¡Bien! ${minutes(sess)} min · ${summaryOf(sess, typeOf)}${volumeOf(sess, typeOf) > 0 ? ' de volumen' : ''}`);
  });
}

/* ---------------- Temporizador de descanso ---------------- */
const $rest = document.getElementById('rest');
let audioCtx = null;

function unlockAudio() {
  // iOS solo permite sonido si el audio se activó con un toque del usuario.
  try {
    audioCtx ??= new (window.AudioContext || window.webkitAudioContext)();
    if (audioCtx.state === 'suspended') audioCtx.resume();
  } catch { /* sin audio */ }
}

function beep() {
  if (!audioCtx) return;
  const t0 = audioCtx.currentTime;
  [0, 0.25, 0.5].forEach((dt, i) => {
    const o = audioCtx.createOscillator(), g = audioCtx.createGain();
    o.frequency.value = i === 2 ? 1320 : 880;
    g.gain.setValueAtTime(0.0001, t0 + dt);
    g.gain.exponentialRampToValueAtTime(0.4, t0 + dt + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dt + 0.18);
    o.connect(g).connect(audioCtx.destination);
    o.start(t0 + dt); o.stop(t0 + dt + 0.2);
  });
}

function startRest(sec) {
  unlockAudio();
  db.rest = { end: Date.now() + sec * 1000, total: sec, fired: false };
  save();
  updateRestBar();
}

$rest.addEventListener('click', e => {
  const b = e.target.closest('[data-rest]');
  if (!b || !db.rest) return;
  const v = b.dataset.rest;
  if (v === 'skip') db.rest = null;
  else {
    const delta = Number(v) * 1000;
    db.rest.end = Math.max(Date.now() + 1000, db.rest.end + delta);
    db.rest.total = Math.max(1, db.rest.total + Number(v));
    db.rest.fired = false;
  }
  save();
  updateRestBar();
});

function updateRestBar() {
  const r = db.rest;
  if (!r) { $rest.hidden = true; return; }
  const leftMs = r.end - Date.now();
  if (leftMs <= 0 && !r.fired) {
    r.fired = true;
    save();
    // Si la app estuvo cerrada mucho rato, no tiene sentido sonar al volver.
    if (leftMs > -10000) {
      beep();
      navigator.vibrate?.([200, 100, 200]);
    }
  }
  if (leftMs < -6000) { db.rest = null; save(); $rest.hidden = true; return; }
  $rest.hidden = false;
  const finished = leftMs <= 0;
  $rest.classList.toggle('finished', finished);
  $rest.querySelector('.rest-title').textContent = finished ? '¡A la siguiente serie!' : 'Descanso';
  $rest.querySelector('.rest-time').textContent = mmss(Math.max(0, Math.ceil(leftMs / 1000)));
  const pct = finished ? 100 : 100 * (1 - leftMs / (r.total * 1000));
  $rest.querySelector('.rest-fill').style.width = `${Math.min(100, Math.max(0, pct))}%`;
}

setInterval(() => {
  updateRestBar();
  const clock = document.getElementById('clock');
  const sess = activeSession();
  if (clock && sess) clock.textContent = hms(Date.now() - new Date(sess.start));
}, 250);

/* ---------------- Historial ---------------- */
function viewHistory() {
  const list = finishedSessions();
  return h('section', {},
    h('h1', {}, 'Historial'),
    list.length ? list.map(historyCard) : h('p', { class: 'hint' }, 'Todavía no hay entrenamientos terminados.'));
}

function historyCard(sess) {
  const open = ui.openHistory === sess.id;
  return h('div', { class: 'card' },
    h('button', {
      class: 'hist-head', 'aria-expanded': String(open),
      onclick: () => { ui.openHistory = open ? null : sess.id; render(); },
    },
      h('span', { class: 'hist-date' }, fmtDate(sess.start)),
      h('span', { class: 'hist-meta' }, `${minutes(sess)} min · ${summaryOf(sess, typeOf)}`)),
    h('div', { class: 'hist-ex' }, sess.entries.map(e => exById(e.exerciseId)?.name ?? '—').join(' · ')),
    open ? h('div', { class: 'hist-detail' },
      sess.entries.map(e => h('p', {}, h('b', {}, exById(e.exerciseId)?.name ?? '—'), ': ', fmtSets(e.sets, typeOf(e.exerciseId)))),
      h('button', { class: 'btn', onclick: () => beginFrom(itemsFromSession(sess)) }, 'Repetir'),
      h('button', { class: 'btn', onclick: () => saveAsRoutine(sess) }, 'Guardar como rutina'),
      h('button', {
        class: 'btn danger small',
        onclick: () => confirmDialog('¿Borrar este entrenamiento del historial?', 'Borrar', () => {
          db.sessions = db.sessions.filter(x => x !== sess);
          save(); render();
        }, true),
      }, 'Borrar entrenamiento')) : null);
}

/* ---------------- Progreso ---------------- */
function seriesFor(exerciseId, metric) {
  return finishedSessions().slice().reverse()
    .map(s => {
      const e = s.entries.find(x => x.exerciseId === exerciseId);
      return e && e.sets.length ? { date: s.start, value: metric.of(e.sets), sets: e.sets } : null;
    })
    .filter(Boolean);
}

function viewProgress() {
  const done = finishedSessions();
  const trained = [];
  for (const s of done) for (const e of s.entries) if (!trained.includes(e.exerciseId)) trained.push(e.exerciseId);
  if (!trained.length) {
    return h('section', {}, h('h1', {}, 'Progreso'),
      h('p', { class: 'hint' }, 'Aquí vas a ver cómo suben tus pesos. Termina tu primer entrenamiento para empezar.'));
  }
  if (!trained.includes(ui.progressEx)) ui.progressEx = trained[0]; // el más reciente

  const type = typeOf(ui.progressEx);
  const metrics = METRICS[type];
  if (!Object.keys(metrics).includes(ui.metric)) ui.metric = Object.keys(metrics)[0];
  const m = metrics[ui.metric];
  const pts = seriesFor(ui.progressEx, m);
  const best = Math.max(...pts.map(p => p.value));
  const lastV = pts[pts.length - 1].value;
  const delta = lastV - pts[0].value;

  const select = h('select', {
    'aria-label': 'Ejercicio',
    onchange: e => { ui.progressEx = e.target.value; render(); },
  }, trained.map(id => h('option', { value: id, selected: id === ui.progressEx }, exById(id)?.name ?? '—')));

  const chartBox = h('div', { class: 'chart' });
  const section = h('section', {},
    h('h1', {}, 'Progreso'),
    h('label', { class: 'field' }, h('span', {}, 'Ejercicio'), select),
    h('div', { class: 'segmented', role: 'group', 'aria-label': 'Métrica' },
      Object.entries(metrics).map(([k, v]) => h('button', {
        'aria-pressed': String(k === ui.metric),
        onclick: () => { ui.metric = k; render(); },
      }, v.label))),
    h('div', { class: 'stats' },
      stat('Mejor', best, m.unit),
      stat('Última', lastV, m.unit),
      stat('Cambio', delta, m.unit, true)),
    h('div', { class: 'card chart-card' },
      h('p', { class: 'chart-title' }, `${m.title} · ${pts.length} ${pts.length === 1 ? 'sesión' : 'sesiones'}`),
      chartBox,
      pts.length < 2 ? h('p', { class: 'hint', style: 'margin:8px' }, 'Con una sesión más ya se ve la tendencia.') : null),
    h('button', { class: 'btn ghost', 'aria-expanded': String(ui.showTable), onclick: () => { ui.showTable = !ui.showTable; render(); } },
      ui.showTable ? 'Ocultar tabla' : 'Ver tabla'),
    ui.showTable ? h('div', { class: 'card' }, h('table', {},
      h('thead', {}, h('tr', {}, h('th', {}, 'Fecha'), h('th', {}, m.label), h('th', {}, 'Series'))),
      h('tbody', {}, pts.slice().reverse().map(p => h('tr', {},
        h('td', {}, fmtShort(p.date)), h('td', {}, `${fmt(p.value)} ${m.unit}`), h('td', {}, fmtSets(p.sets, type))))))) : null);

  // El gráfico se dibuja al ancho real de la pantalla.
  requestAnimationFrame(() => drawChart(chartBox, pts, m, type));
  return section;
}

function stat(label, value, unit, signed = false) {
  const txt = signed ? `${value > 0 ? '+' : value < 0 ? '−' : '±'}${fmt(Math.abs(value))}` : fmt(value);
  return h('div', { class: 'stat' },
    h('div', { class: 'stat-label' }, label),
    h('div', { class: 'stat-value' }, txt, ' ', h('small', {}, unit)));
}

// minStep = 1 para lo que se cuenta entero (repeticiones, segundos).
function niceTicks(min, max, minStep = 0, count = 4) {
  if (min === max) { const pad = Math.max(1, Math.abs(min) * 0.1); min = Math.max(0, min - pad); max += pad; }
  const raw = Math.max((max - min) / count, minStep);
  const mag = 10 ** Math.floor(Math.log10(raw));
  const step = [1, 2, 2.5, 5, 10].map(f => f * mag).find(st => st >= raw && (!minStep || Number.isInteger(st)));
  const lo = Math.floor(min / step) * step, hi = Math.ceil(max / step) * step;
  const ticks = [];
  for (let v = lo; v <= hi + step / 2; v += step) ticks.push(+v.toFixed(6));
  return ticks;
}

function drawChart(box, pts, m, type) {
  const W = Math.max(280, box.clientWidth), H = 220;
  const M = { l: 44, r: 20, t: 22, b: 28 };
  const iw = W - M.l - M.r, ih = H - M.t - M.b;

  const ticks = niceTicks(Math.min(...pts.map(p => p.value)), Math.max(...pts.map(p => p.value)), m.unit === 'kg' ? 0 : 1);
  const y0 = ticks[0], y1 = ticks[ticks.length - 1];
  const ts = pts.map(p => new Date(p.date).getTime());
  const t0 = ts[0], t1 = ts[ts.length - 1];
  const x = t => pts.length < 2 ? M.l + iw / 2 : M.l + ((t - t0) / (t1 - t0)) * iw;
  const y = v => M.t + ih - ((v - y0) / (y1 - y0)) * ih;
  const P = pts.map((p, i) => ({ ...p, px: x(ts[i]), py: y(p.value) }));

  const svg = s('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': `${m.title}. Última: ${fmt(pts[pts.length - 1].value)} ${m.unit}` });

  // Grilla y eje Y
  for (const v of ticks) {
    svg.append(s('line', { class: 'grid', x1: M.l, x2: W - M.r, y1: y(v), y2: y(v) }));
    svg.append(s('text', { x: M.l - 8, y: y(v) + 4, 'text-anchor': 'end' }, fmt(v)));
  }
  // Eje X: primera y última fecha (y una al medio si hay espacio)
  const xLabels = pts.length < 2 ? [0] : pts.length > 4 && iw > 300 ? [0, Math.floor((pts.length - 1) / 2), pts.length - 1] : [0, pts.length - 1];
  for (const i of xLabels) {
    const anchor = pts.length < 2 ? 'middle' : i === 0 ? 'start' : i === pts.length - 1 ? 'end' : 'middle';
    svg.append(s('text', { x: P[i].px, y: H - 6, 'text-anchor': anchor }, fmtShort(P[i].date)));
  }

  if (P.length > 1) {
    const d = P.map((p, i) => `${i ? 'L' : 'M'}${p.px.toFixed(1)},${p.py.toFixed(1)}`).join('');
    svg.append(s('path', { class: 'area', d: `${d}L${P[P.length - 1].px},${M.t + ih}L${P[0].px},${M.t + ih}Z` }));
    svg.append(s('path', { class: 'line', d }));
  }
  const cross = s('line', { class: 'cross', y1: M.t, y2: M.t + ih, visibility: 'hidden' });
  svg.append(cross);
  const dots = P.map(p => { const c = s('circle', { class: 'dot', cx: p.px, cy: p.py, r: 4 }); svg.append(c); return c; });

  // Etiqueta solo en el último punto
  const L = P[P.length - 1];
  svg.append(s('text', { class: 'end-label', x: L.px, y: L.py - 10, 'text-anchor': P.length < 2 ? 'middle' : 'end' }, `${fmt(L.value)} ${m.unit}`));

  // Capa táctil: tocar o pasar el dedo muestra el punto más cercano
  const hit = s('rect', { x: M.l - 10, y: 0, width: iw + 20, height: H, fill: 'transparent' });
  svg.append(hit);
  const tip = h('div', { class: 'tooltip', hidden: true });

  function show(clientX) {
    const r = svg.getBoundingClientRect();
    const sx = (clientX - r.left) * (W / r.width);
    let k = 0;
    P.forEach((p, i) => { if (Math.abs(p.px - sx) < Math.abs(P[k].px - sx)) k = i; });
    const p = P[k];
    dots.forEach((d, i) => d.classList.toggle('active', i === k));
    cross.setAttribute('x1', p.px); cross.setAttribute('x2', p.px); cross.setAttribute('visibility', 'visible');
    tip.replaceChildren(
      h('div', { class: 'muted' }, fmtDate(p.date)),
      h('b', {}, `${fmt(p.value)} ${m.unit}`),
      h('div', { class: 'muted' }, fmtSets(p.sets, type)));
    tip.hidden = false;
    const scale = r.width / W;
    const left = Math.min(Math.max(p.px * scale, 70), r.width - 70);
    tip.style.left = `${left}px`;
    tip.style.top = `${p.py * scale - 12}px`;
  }
  function hide() {
    tip.hidden = true;
    cross.setAttribute('visibility', 'hidden');
    dots.forEach(d => d.classList.remove('active'));
  }
  hit.addEventListener('pointerdown', e => show(e.clientX));
  hit.addEventListener('pointermove', e => show(e.clientX));
  hit.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') hide(); });

  box.replaceChildren(svg, tip);
}

let resizeTimer;
window.addEventListener('resize', () => {
  clearTimeout(resizeTimer);
  resizeTimer = setTimeout(() => { if (ui.view === 'progress') render(); }, 150);
});

/* ---------------- Ajustes ---------------- */
function viewSettings() {
  const out = h('output', {}, mmss(db.settings.restSec));
  const step = d => {
    db.settings.restSec = Math.min(600, Math.max(15, db.settings.restSec + d));
    out.textContent = mmss(db.settings.restSec);
    save();
  };
  const fileInput = h('input', { type: 'file', accept: 'application/json,.json', hidden: true, onchange: e => importBackup(e.target.files[0]) });
  const persisted = h('span', { class: 'muted' });
  navigator.storage?.persisted?.().then(p => { persisted.textContent = p ? 'Protegidos contra borrado automático.' : ''; });

  return h('section', {},
    h('h1', {}, 'Ajustes'),
    h('div', { class: 'card setting' },
      h('div', {}, h('div', {}, 'Descanso por defecto'), h('div', { class: 'muted' }, 'Parte al marcar ✓ una serie')),
      h('div', { class: 'stepper' },
        h('button', { 'aria-label': 'Menos descanso', onclick: () => step(-15) }, '−'), out,
        h('button', { 'aria-label': 'Más descanso', onclick: () => step(15) }, '+'))),

    h('h2', {}, 'Respaldo'),
    h('div', { class: 'card' },
      h('p', { class: 'muted', style: 'margin-top:0' },
        'Tus datos viven solo en este teléfono. Exporta un respaldo de vez en cuando (por ejemplo a Archivos o iCloud Drive). ', persisted),
      h('button', { class: 'btn primary', onclick: exportBackup }, 'Exportar respaldo'),
      h('button', { class: 'btn', onclick: () => fileInput.click() }, 'Importar respaldo'),
      fileInput),

    h('h2', {}, 'Zona peligrosa'),
    h('div', { class: 'card' },
      h('button', {
        class: 'btn danger',
        onclick: () => confirmDialog('¿Borrar TODOS los datos? Esto no se puede deshacer. Exporta un respaldo antes si lo quieres conservar.', 'Borrar todo', () => {
          db = freshDb(); save(); render(); toast('Datos borrados');
        }, true),
      }, 'Borrar todos los datos')),
    h('p', { class: 'hint', style: 'text-align:center;font-size:13px' },
      `${finishedSessions().length} entrenamientos · ${db.exercises.length} ejercicios`));
}

async function exportBackup() {
  const name = `gym-respaldo-${new Date().toISOString().slice(0, 10)}.json`;
  const blob = new Blob([JSON.stringify(db, null, 2)], { type: 'application/json' });
  const file = new File([blob], name, { type: 'application/json' });
  // En iPhone abre el menú Compartir (Guardar en Archivos, AirDrop, etc.).
  if (navigator.canShare?.({ files: [file] })) {
    try { await navigator.share({ files: [file], title: 'Respaldo Mi Gym' }); return; }
    catch (e) { if (e.name === 'AbortError') return; }
  }
  const a = h('a', { href: URL.createObjectURL(blob), download: name });
  document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

async function importBackup(file) {
  if (!file) return;
  let data;
  try { data = JSON.parse(await file.text()); } catch { toast('Ese archivo no es un respaldo válido'); return; }
  if (!isValidDb(data)) { toast('Ese archivo no es un respaldo de Mi Gym'); return; }
  const n = data.sessions.filter(x => x.end).length;
  confirmDialog(`¿Reemplazar tus datos actuales por el respaldo (${n} entrenamientos)?`, 'Reemplazar', () => {
    db = upgrade(data); save(); render(); toast('Respaldo importado');
  }, true);
}

/* ---------------- Arranque ---------------- */
if (activeSession()) ui.view = 'train';
render();

if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('sw.js').catch(() => {});
}
