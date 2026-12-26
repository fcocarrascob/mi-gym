# Guía de ejercicios, repetir entrenamiento y rutinas

## Para qué

Consultar en pleno gym cómo se hace un ejercicio, y no rearmar a mano un entrenamiento ya hecho.

## Decidido por el usuario

- Guía con **esquemas dibujados**, no fotos ni videos.
- Al repetir, los kg y reps **de la última vez aparecen en gris**; no se copian como escritos.
- De las ideas extra entran solo las **rutinas con nombre**.

## Restricciones

- Sin dependencias ni compilación. Todo funciona sin internet.
- Los datos y respaldos existentes siguen sirviendo sin conversión.

## 1. Guía del ejercicio

Botón ⓘ junto al nombre, en la tarjeta de «En curso» y en la lista de «Agregar ejercicio».
Abre una ficha en el panel inferior que ya usa la app:

    Sentadilla                      ✕
    [ 1 Inicio ]  →  [ 2 Abajo ]
    Músculos: cuádriceps, glúteos
    1. Apoya la barra sobre los trapecios…
    2. Baja con la espalda firme…
    3. Sube empujando el suelo…
    Error común: despegar los talones

- 2 o 3 posturas por ejercicio, numeradas. Vista lateral o frontal, la que muestre mejor el movimiento.
- Figura con volumen simple (cabeza, tronco, brazos y piernas), equipo en otro tono y flecha de movimiento.
  Usa los colores de la app.
- Cubre los 12 ejercicios de fábrica. Se asocian por nombre, ignorando tildes y mayúsculas, así que
  también aparece en los ejercicios que ya están en el teléfono.
- Los ejercicios creados por el usuario no muestran ⓘ.
- La guía es orientación general de técnica; no reemplaza a un entrenador.

**Orden:** primero se dibuja solo la sentadilla y el usuario aprueba el estilo; después, los otros 11.

## 2. Repetir entrenamiento

- Botón «Repetir» en el detalle de cada entrenamiento del historial y en «Último entrenamiento».
- Abre uno nuevo con los mismos ejercicios, en el mismo orden y con igual número de series, todas vacías y sin marcar.
- Los valores en gris son los de la última vez de cada ejercicio, aunque se repita un entrenamiento antiguo.
- No abre el selector de ejercicios. Se pueden agregar o quitar ejercicios como siempre.
- Con un entrenamiento en curso no crea otro: avisa y lo deja intacto.

## 3. Rutinas

- «Guardar como rutina» en el detalle del historial: pide un nombre.
- Guarda ejercicios, orden y número de series, no pesos.
- Aparecen en Entrenar, bajo «Empezar entrenamiento»; un toque empieza igual que Repetir.
- Se pueden renombrar y borrar. Borrar una rutina no toca el historial.
- Un nombre ya usado pregunta si reemplazar: esa es la forma de actualizar una rutina.
- Van incluidas en el respaldo. Un respaldo antiguo, sin rutinas, se importa bien.

## Enfoques considerados para los esquemas

1. **Posturas como datos y un solo dibujante SVG (elegido).** Cada postura son coordenadas de articulaciones
   y equipo. Estilo uniforme, liviano, y agregar un ejercicio es agregar datos.
2. **Un SVG hecho a mano por postura.** Más libertad, pero más de 24 dibujos difíciles de mantener iguales.
3. **Fotos de free-exercise-db.** Muestran mejor la postura; el usuario prefirió esquemas.

## Construcción

- `guides.js` nuevo: textos, posturas y dibujante. Se carga antes de `app.js`.
- Rutinas en `db.routines`: `{ id, name, items: [{ exerciseId, sets }] }`. Si falta, se usa una lista vacía.
  `version` sigue en 1.
- Repetir y rutinas comparten una misma función para crear la sesión.
- `sw.js`: agrega `guides.js` y sube la versión de la caché.
- README actualizado.

## Verificación

- Prueba automática: los 12 ejercicios tienen guía completa.
- En Chrome, tamaño iPhone: cada esquema; repetir con y sin sesión en curso; crear, usar, renombrar,
  reemplazar y borrar rutinas; datos y respaldo antiguos; uso sin internet.

## Fuera de alcance

Animaciones, guías para ejercicios propios, editor de rutinas desde cero, récords, notas y recordatorio de respaldo.
