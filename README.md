# Mi Gym

App web instalable (PWA) para anotar entrenamientos desde el iPhone. Es HTML, CSS y JS
puros, sin dependencias ni paso de compilación.

- **Entrenar**: series con kg y repeticiones, con lo que hiciste la última vez a la vista
  (en gris, como sugerencia). Al marcar ✓ parte el descanso.
- **Guía**: el botón ⓘ muestra un esquema, los pasos y el error común de los 20 ejercicios que trae la app.
- **Categorías**: Peso propio (se mide en repeticiones o segundos, con lastre opcional) y Gimnasio.
- **Repetir**: vuelve a empezar un entrenamiento terminado, con los mismos ejercicios y series.
- **Rutinas**: guarda un entrenamiento del historial con nombre y empiézalo con un toque.
- **Descanso**: cuenta regresiva con −15/+15 y Saltar. Suena al terminar.
- **Historial**: entrenamientos terminados, con su detalle.
- **Progreso**: gráfico por ejercicio (peso máximo, 1RM estimado o volumen) y tabla.
- **Ajustes**: descanso por defecto, exportar e importar un respaldo, borrar todo.

Los datos se guardan solo en el teléfono (`localStorage`). Exporta un respaldo de vez en cuando.

## Probarla en el PC

```bash
python -m http.server 8765
```

Abre http://localhost:8765. En Chrome, F12 → modo dispositivo para verla con tamaño de iPhone.

Pruebas automáticas (necesitan Node):

```bash
node --test tests/*.test.js
```

## Pasarla al iPhone

Necesita estar publicada en HTTPS: sin HTTPS no funciona sin internet. Dos opciones gratis:

1. **Netlify Drop**: arrastra esta carpeta a https://app.netlify.com/drop y te da un enlace.
2. **GitHub Pages**: sube la carpeta a un repositorio y activa Pages en Settings → Pages.

Después, en el iPhone:

1. Abre el enlace en **Safari** (en otro navegador no se puede instalar).
2. Toca Compartir → **Agregar a pantalla de inicio**.
3. Ábrela desde el ícono: se abre a pantalla completa y funciona sin internet.

## Actualizar

Vuelve a publicar los archivos. El teléfono descarga la versión nueva en segundo plano
y la usa la siguiente vez que abras la app. Tus datos no se tocan.

## Limitaciones conocidas en iPhone

- El sonido del descanso no suena con el iPhone en silencio, ni con la app en segundo plano:
  el aviso se ve al volver a la app.
- Si no abres la app durante semanas, iOS podría borrar sus datos. Por eso existe el respaldo.
