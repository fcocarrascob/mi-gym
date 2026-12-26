# Categorías y peso propio: plan de implementación

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Clasificar ejercicios por tipo, sumar 8 de peso propio con esquema y medir su progreso sin kilos.

**Architecture:** `exercises.js` (nuevo, sin DOM) concentra tipos, catálogo, normalización, formato y métricas. `app.js` solo pinta. Carga después de `workouts.js` y antes de `guides.js`.

**Spec:** `docs/superpowers/specs/2026-12-25-categorias-peso-propio-design.md`

## Global Constraints

- Sin dependencias; `version` sigue en 1; las series no cambian de forma (`reps` = repeticiones o segundos).
- DOM solo con `h()`/`s()`; botones nuevos de al menos 44 px; no se publica sin permiso.

## Review Focus

1. Datos sin `type`, o con un tipo desconocido: toman el del catálogo por nombre, o Con pesas (tarea 1).
2. Abrir o importar dos veces: no se duplican los ejercicios nuevos (tarea 1).
3. Ejercicio inexistente en el historial: se trata como Con pesas, sin error (tarea 1).
4. Métrica elegida que no existe para el tipo siguiente: pasa a la primera del tipo (tarea 2).
5. Falta `exercises.js` por una actualización a medias: avisa y no toca los datos (tarea 2).

### Task 1: Tipos, formato y métricas

**Files:** Create `exercises.js`, `tests/exercises.test.js`

**Produces:** `TYPES`, `CATALOG: [name, type][]`, `withExercises(db, newId) -> db`, `fmt(n)`, `fmtSets(sets, type)`, `METRICS[type][clave] = { label, title, unit, of(sets) }`, `volumeOf(sess, typeOf)`, `summaryOf(sess, typeOf)`.

- [ ] Pruebas primero: Review Focus 1 a 3; `80×8`, `12 reps`, `10 reps +5 kg`, `45 s`; métricas de cada tipo; volumen sin tiempo; «3 series» y «1 serie» si el volumen es 0.
- [ ] Implementar, pruebas en verde, commit.

### Task 2: Interfaz

**Files:** Modify `app.js`, `index.html`, `styles.css`, `sw.js`, `tests/app.test.js`

- [ ] Filtro, búsqueda global, elección de tipo al crear y ⋯ para cambiarlo.
- [ ] Encabezados «Lastre kg», «Reps» y «Seg»; historial, mensaje final y Progreso por tipo.
- [ ] `exercises.js` en la protección de arranque y en `SHELL`; caché `mi-gym-v3`.
- [ ] Pruebas en verde y recorrido en Chrome a 390 px; commit.

### Task 3: Ocho esquemas y cierre

**Files:** Modify `guides.js`, `tests/guides.test.js`, `README.md`

- [ ] Prueba: todo `CATALOG` tiene guía y `GUIDES.length === 20`. Una pierna trasera propia (`kneeFar`, `ankleFar`, `toeFar`) para las zancadas.
- [ ] Dibujar, revisar cada uno en Chrome, probar la actualización desde la versión publicada, commit.
- [ ] Revisión independiente de la rama.
