# Categorías y ejercicios de peso propio

## Para qué

Elegir ejercicios según dónde se entrena (sin pesas o en el gimnasio) y ver avance real en los que no usan kilos.

## Decidido por el usuario

- Dos categorías: **Peso propio** y **Gimnasio**.
- Alcance completo: categorías, unos 8 ejercicios nuevos con esquema, y progreso por repeticiones o segundos.
- Sin lista de consulta fuera del entrenamiento, por ahora.

## Restricciones

- Sin dependencias; todo funciona sin internet.
- No se pierde ni cambia ningún dato: historial, rutinas y respaldos anteriores se abren igual.

## 1. Tipos de ejercicio

| Tipo | Categoría | Se anota | Ejemplo en el historial |
|---|---|---|---|
| Con pesas | Gimnasio | kg y reps | 80×8 |
| Por repeticiones | Peso propio | reps, y lastre opcional | 12 reps · 10 reps +5 kg |
| Por tiempo | Peso propio | segundos, y lastre opcional | 45 s |

- Los segundos se escriben a mano; no hay cronómetro.
- Dominadas pasa a Peso propio. Los kg ya anotados se leen como lastre.

## 2. Agregar ejercicio

    Agregar ejercicio
    [ Buscar o crear ejercicio        ]
    [ Todos ] [ Peso propio ] [ Gimnasio ]
    Dominadas                        ⓘ
    Flexiones                        ⓘ

- Parte en «Todos» y recuerda la última elección mientras la app esté abierta.
- Al escribir se busca en todas las categorías, para no crear un duplicado de algo que está en la otra.
- Al crear un ejercicio se elige su tipo entre los tres.
- Los ejercicios propios muestran ⋯ donde los de fábrica muestran ⓘ: ahí se cambia el tipo.
  Los que ya existen parten como Con pesas.

## 3. Ejercicios nuevos

Con esquema, músculos, pasos y error común, en el estilo aprobado:
Flexiones, Fondos en paralelas, Sentadilla sin peso, Zancadas, Plancha (por tiempo), Puente de glúteos,
Elevación de piernas y Remo invertido.

- Se agregan una sola vez a los datos que ya están en el teléfono.
- Si el usuario ya creó uno con el mismo nombre, no se duplica: conserva su historial y toma el tipo y la guía.

## 4. Progreso e historial

- Por repeticiones: Mejor serie, Total de reps y Lastre máximo.
- Por tiempo: Mejor serie y Total, en segundos.
- Con pesas: igual que hoy.
- El volumen en kg de un entrenamiento no cuenta los ejercicios por tiempo. Si da 0, se muestra la cantidad
  de series en vez de «0 kg», también en el mensaje al terminar.

## Enfoques considerados

1. **Guardar el tipo en cada ejercicio (elegido).** Las series no cambian de forma: `reps` guarda repeticiones
   o segundos según el tipo. Los datos viejos sirven sin conversión.
2. **Deducir la categoría de una lista fija de nombres.** Menos cambios, pero los ejercicios propios no podrían
   clasificarse.
3. **Un formato de serie distinto por tipo.** Más explícito, pero obliga a convertir el historial y los respaldos.

## Construcción

- `exercise.type`: `'weight' | 'reps' | 'time'`; la categoría se deduce del tipo. `version` sigue en 1.
- Una marca en los datos indica que los ejercicios nuevos ya se agregaron.
- La normalización corre al abrir la app y al importar un respaldo.
- `sw.js` sube la versión de la caché. README actualizado.

## Verificación

- Pruebas: datos y respaldos antiguos, sin duplicados, formatos, métricas y volumen por tipo, 20 guías completas.
- En Chrome a 390 px: filtros, búsqueda, creación y cambio de tipo, un entrenamiento mixto completo, Progreso
  de cada tipo y los 8 esquemas nuevos. Actualización desde la versión publicada sin perder datos.

## Fuera de alcance

Lista de consulta, cronómetro para la plancha, categorías por músculo y peso corporal del usuario.
