# Guía, repetir y rutinas: plan de implementación

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Consultar la técnica de cada ejercicio con esquemas, repetir un entrenamiento terminado y guardar rutinas.

**Architecture:** La lógica de datos sin DOM va en `workouts.js`; textos, posturas y dibujante en `guides.js`; `app.js` pone los botones y paneles. Son scripts clásicos que comparten ámbito global, cargados en ese orden antes de `app.js`.

**Tech Stack:** HTML, CSS y JS puros; pruebas con `node --test` (Node 24, ya instalado).

**Spec:** `docs/superpowers/specs/2026-12-25-guia-repetir-rutinas-design.md`

## Global Constraints

- Sin dependencias ni compilación; todo funciona sin internet.
- `version` sigue en 1; datos y respaldos anteriores se abren sin conversión.
- Interfaz y comentarios en español. DOM solo con `h()` y `s()`, nunca `innerHTML`.
- Botones táctiles nuevos de al menos 44 px.
- Rama `guia-repetir-rutinas`. No se publica (push) sin que el usuario lo pida.

## Review Focus

1. Respaldo o datos sin `routines`, o con un valor que no es lista: se abren con lista vacía (tarea 1).
2. Rutina que apunta a un ejercicio inexistente: se omite; si no queda ninguno, avisa y no crea sesión (tarea 1).
3. Doble toque en Repetir, o repetir con sesión en curso: una sola sesión, intacta (tareas 1 y 2).
4. Nombre de rutina vacío, o igual salvo tildes y mayúsculas: no guarda, o pregunta si reemplazar (tareas 1 y 3).
5. Actualizar la app instalada: nunca mezcla `app.js` nuevo con `index.html` viejo de la caché HTTP (tarea 6).

---

### Task 1: Lógica de sesiones y rutinas

**Files:** Create `workouts.js`, `tests/load.js`, `tests/workouts.test.js`

**Interfaces (Produces):**
- `normName(text) -> string`: sin tildes, minúsculas, sin espacios en los extremos.
- `withRoutines(db) -> db`: deja `db.routines` como lista; conserva la existente.
- `itemsFromSession(sess) -> [{ exerciseId, sets }]`: `sets` es la cantidad.
- `startFrom(db, items, id, nowIso) -> 'ok' | 'active' | 'empty'`: agrega la sesión solo con `'ok'`.
- `findRoutine(db, name) -> routine | undefined`: compara con `normName`.
- `putRoutine(db, name, items, id) -> routine | null`: crea, o reemplaza `items` y `name` conservando el id; `null` si el nombre queda vacío.
- `renameRoutine(db, routine, name) -> 'ok' | 'empty' | 'taken'`.
- `tests/load.js` exporta `load(files, expr)`: ejecuta los scripts en un mismo contexto `vm` y devuelve `expr`.

- [ ] **Step 1: Escribir las pruebas** (comparar con `JSON.stringify`, porque los objetos vienen de otro contexto)

```js
const mk = () => ({ exercises: [{ id: 'a' }, { id: 'b' }], sessions: [], routines: [] });
// withRoutines
eq(withRoutines({}).routines, []); eq(withRoutines({ routines: 'x' }).routines, []);
// itemsFromSession conserva orden y cantidad
eq(itemsFromSession({ entries: [{ exerciseId: 'b', sets: [{}, {}] }, { exerciseId: 'a', sets: [{}] }] }),
   [{ exerciseId: 'b', sets: 2 }, { exerciseId: 'a', sets: 1 }]);
// startFrom: series vacías, omite inexistentes, no duplica
const db = mk();
assert.equal(startFrom(db, [{ exerciseId: 'a', sets: 2 }, { exerciseId: 'zz', sets: 1 }], 's1', 'T'), 'ok');
eq(db.sessions, [{ id: 's1', start: 'T', end: null, entries: [{ exerciseId: 'a',
   sets: [{ kg: '', reps: '', done: false }, { kg: '', reps: '', done: false }] }] }]);
assert.equal(startFrom(db, [{ exerciseId: 'b', sets: 1 }], 's2', 'T'), 'active');
assert.equal(db.sessions.length, 1);
assert.equal(startFrom(mk(), [{ exerciseId: 'zz', sets: 1 }], 's', 'T'), 'empty');
// rutinas
const r = mk();
assert.equal(putRoutine(r, '  ', [], 'r0'), null);
putRoutine(r, 'Día de pierna', [{ exerciseId: 'a', sets: 1 }], 'r1');
putRoutine(r, 'dia de PIERNA', [{ exerciseId: 'b', sets: 3 }], 'r2');
eq(r.routines, [{ id: 'r1', name: 'dia de PIERNA', items: [{ exerciseId: 'b', sets: 3 }] }]);
putRoutine(r, 'Empuje', [], 'r3');
assert.equal(renameRoutine(r, r.routines[1], 'Día de pierna'), 'taken');
assert.equal(renameRoutine(r, r.routines[1], ' '), 'empty');
assert.equal(renameRoutine(r, r.routines[0], 'Día de pierna'), 'ok');
```

- [ ] **Step 2:** `node --test tests/*.test.js` → falla: `workouts.js` no existe.
- [ ] **Step 3:** Implementar `workouts.js` y `tests/load.js` con las firmas anteriores.
- [ ] **Step 4:** Repetir el comando → todo pasa.
- [ ] **Step 5:** Commit `feat: lógica de repetir y rutinas`.

### Task 2: Repetir entrenamiento

**Files:** Modify `index.html`, `app.js` (`load`, `freshDb`, `importBackup`, `viewTrain`, `historyCard`, `openPicker`)

**Interfaces:** Consumes la tarea 1. Produces `beginFrom(items)` en `app.js`.

- [ ] **Step 1:** Cargar `workouts.js` antes de `app.js`. Aplicar `withRoutines` en `load`, `freshDb` e `importBackup`. Reemplazar el `norm` local de `openPicker` por `normName`.
- [ ] **Step 2:** `beginFrom(items)` llama a `startFrom(db, items, uid(), new Date().toISOString())`. Con `'ok'`: guarda, pide `storage.persist` como `startSession`, va a Entrenar y sube al inicio. Con `'active'`: toast «Ya tienes un entrenamiento en curso». Con `'empty'`: toast «Esos ejercicios ya no existen».
- [ ] **Step 3:** Botón «Repetir» en «Último entrenamiento» y, como primera acción, en el detalle del historial.
- [ ] **Step 4:** En Chrome a 390×844, con dos sesiones de sentadilla (80 kg antigua, 100 kg reciente): repetir la antigua muestra sus series vacías y 100 en gris; ✓ lo acepta; repetir otra vez avisa y no cambia la sesión. Consola sin errores.
- [ ] **Step 5:** Commit `feat: repetir un entrenamiento terminado`.

### Task 3: Rutinas

**Files:** Modify `app.js` (`viewTrain`, `historyCard`), `styles.css`

**Interfaces:** Consumes la tarea 1 y `beginFrom(items)`. Produces `openNameSheet(title, initial, onSave)`; `onSave(name)` devuelve `true` si el panel debe cerrarse.

- [ ] **Step 1:** «Guardar como rutina» en el detalle del historial abre `openNameSheet`. Vacío: toast «Escribe un nombre» y sigue abierto. Repetido: `confirmDialog` «Ya existe la rutina «X». ¿Reemplazarla?». Al guardar: toast «Rutina guardada».
- [ ] **Step 2:** En Entrenar, bajo «Empezar entrenamiento», sección «Rutinas» solo si hay alguna. Cada fila: botón con nombre y ejercicios, que llama a `beginFrom(r.items)`, y botón ⋯ con Renombrar, Borrar (con confirmación) y Cancelar. Renombrar a un nombre usado: toast «Ya hay una rutina con ese nombre».
- [ ] **Step 3:** En Chrome: guardar, empezar, renombrar, reemplazar y borrar; el historial no cambia. Importar un respaldo sin `routines` funciona, y uno exportado con rutinas las recupera. Un nombre largo no desborda.
- [ ] **Step 4:** Commit `feat: rutinas con nombre`.

### Task 4: Ficha y esquema de la sentadilla

**Files:** Create `guides.js`, `tests/guides.test.js`; Modify `index.html`, `app.js` (`exerciseCard`, `openPicker`), `styles.css`

**Interfaces:**
- Consumes `normName`, `s()`, `h()`, `openSheet`.
- Produces `GUIDES: [{ name, muscles: string[], steps: string[], mistake: string, poses: Pose[] }]`, `guideFor(name) -> guide | null`, `drawPose(pose) -> SVGElement` y, en `app.js`, `openGuide(ex)`.
- `Pose = { label, view: 'side' | 'front', joints, gear: Gear[], arrow?: [[x, y], [x, y]] }`, en un lienzo de 200×200 con el suelo en y=185.
- `joints`: `head, neck, hip` y `shoulder, elbow, hand, knee, ankle, toe` como `[x, y]` en vista lateral; en vista frontal estos seis llevan sufijo `L` y `R`.
- `Gear = { type: 'plate' | 'bar' | 'dumbbell' | 'bench' | 'cable' | 'box', ...coordenadas }`.

- [ ] **Step 1: Prueba**

```js
assert.equal(guideFor(' SENTADILLA ').name, 'Sentadilla');
assert.equal(guideFor('Mi ejercicio'), null);
for (const g of GUIDES) {
  assert.ok(g.muscles.length && g.mistake);
  assert.ok(g.steps.length >= 3 && g.steps.length <= 5);
  assert.ok(g.poses.length >= 2 && g.poses.length <= 3);
  for (const p of g.poses) {
    assert.ok(p.label);
    for (const [x, y] of Object.values(p.joints)) assert.ok(x >= 0 && x <= 200 && y >= 0 && y <= 200);
  }
  // Mismo cuerpo en todas las posturas laterales: muslo y pierna no cambian de largo más de 5 %.
  const side = g.poses.filter(p => p.view === 'side').map(p => p.joints);
  for (const [a, b] of [['hip', 'knee'], ['knee', 'ankle']]) {
    const len = side.map(j => Math.hypot(j[a][0] - j[b][0], j[a][1] - j[b][1]));
    if (len.length) assert.ok(Math.max(...len) / Math.min(...len) <= 1.05);
  }
}
```

- [ ] **Step 2:** Ejecutar → falla: `guides.js` no existe.
- [ ] **Step 3:** Implementar `guides.js` con la sentadilla (lateral, «Inicio» y «Abajo»). Extremidades como trazos gruesos de punta redonda, equipo en otro tono, flecha en `--accent`.
- [ ] **Step 4:** `openGuide(ex)`: título y cierre, posturas numeradas en fila, músculos, pasos y «Error común». El panel se desplaza si no cabe. ⓘ solo si `guideFor(ex.name)`; en el selector es un botón aparte de la fila, no anidado, y al cerrar la ficha el selector sigue abierto.
- [ ] **Step 5:** Pruebas en verde; revisar la ficha en Chrome desde ambos lugares.
- [ ] **Step 6:** Commit `feat: guía con esquema de la sentadilla`.
- [ ] **Step 7: PAUSA.** Mostrar la captura al usuario y pedir su aprobación del estilo en formulario. No seguir a la tarea 5 sin ella.

### Task 5: Los otros 11 ejercicios

**Files:** Modify `guides.js`, `tests/guides.test.js`

- [ ] **Step 1:** Agregar la prueba: `guideFor` devuelve una guía para cada nombre de `DEFAULT_EXERCISES` (los 12, copiados en la prueba), y `GUIDES.length === 12`. Ejecutar → falla.
- [ ] **Step 2:** Agregar los datos con estas vistas y posturas:

| Ejercicio | Vista | Posturas | Equipo |
|---|---|---|---|
| Press banca | lateral | Arriba, Al pecho | banco, disco |
| Peso muerto | lateral | Desde el suelo, De pie | disco |
| Press militar | lateral | En los hombros, Arriba | disco |
| Remo con barra | lateral | Brazos estirados, Al abdomen | disco |
| Dominadas | frontal | Colgado, Mentón sobre la barra | barra fija |
| Jalón al pecho | frontal | Arriba, Al pecho | barra, cable, asiento |
| Prensa | lateral | Piernas extendidas, Rodillas flexionadas | respaldo, plataforma |
| Hip thrust | lateral | Cadera abajo, Cadera arriba | banco, disco |
| Curl de bíceps | lateral | Abajo, Arriba | mancuerna |
| Extensión de tríceps | lateral | Codos flexionados, Brazos extendidos | polea, cable |
| Elevaciones laterales | frontal | Abajo, A la altura del hombro | mancuernas |

- [ ] **Step 3:** Pruebas en verde.
- [ ] **Step 4:** Mirar en Chrome las 12 fichas, una por una: la postura se reconoce, las manos tocan el equipo, nada sale del recuadro.
- [ ] **Step 5:** Commit `feat: esquemas de los 12 ejercicios`.

### Task 6: Sin internet, README y cierre

**Files:** Modify `sw.js`, `README.md`

- [ ] **Step 1:** En `sw.js`: agregar `./workouts.js` y `./guides.js` a `SHELL`, subir a `mi-gym-v2` y precargar con `new Request(url, { cache: 'reload' })`; la descarga en segundo plano usa `cache: 'no-cache'`.
- [ ] **Step 2:** README: guía, repetir, rutinas y `node --test tests/*.test.js`.
- [ ] **Step 3:** En Chrome: abrir la versión de `main`, pasar a la nueva en el mismo origen y recargar: la app abre sin errores y conserva los datos. Detener el servidor y recargar: abre y muestra una guía.
- [ ] **Step 4:** Ejecutar todas las pruebas y commit `feat: guía y rutinas sin internet`.
