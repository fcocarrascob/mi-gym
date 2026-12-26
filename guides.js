'use strict';

/* =========================================================
   Guía de ejercicios: textos y esquemas.
   Cada postura son coordenadas en un lienzo de 200×200 (suelo
   en y=185) y drawPose() las dibuja todas con el mismo estilo.
   Agregar un ejercicio es agregar datos, no código.
   ========================================================= */

const GUIDES = [
  {
    name: 'Sentadilla',
    muscles: ['Cuádriceps', 'Glúteos', 'Zona lumbar y abdomen'],
    steps: [
      'Apoya la barra sobre los trapecios, no sobre el cuello. Pies al ancho de los hombros, puntas un poco hacia afuera.',
      'Toma aire y aprieta el abdomen. Baja llevando la cadera atrás y abajo, con las rodillas en la dirección de los pies.',
      'Baja hasta que los muslos queden cerca de la horizontal, sin redondear la espalda.',
      'Sube empujando el suelo con todo el pie y suelta el aire al final.',
    ],
    mistake: 'Despegar los talones o dejar que las rodillas se junten al subir.',
    poses: [
      {
        label: 'Inicio', view: 'side',
        joints: {
          head: [107, 27], neck: [103, 44], shoulder: [102, 50], elbow: [90, 70], hand: [99, 49],
          hip: [97, 96], knee: [98, 138], ankle: [95, 178], toe: [115, 181],
        },
        gear: [{ type: 'plate', at: [97, 48] }],
      },
      {
        label: 'Abajo', view: 'side',
        joints: {
          head: [118, 81], neck: [109, 97], shoulder: [106, 103], elbow: [90, 121], hand: [102, 102],
          hip: [83, 143], knee: [124, 150], ankle: [95, 178], toe: [115, 181],
        },
        gear: [{ type: 'plate', at: [100, 101] }],
        arrow: [[160, 60], [160, 125]],
      },
    ],
  },
];

const guideFor = name => GUIDES.find(g => normName(g.name) === normName(name)) ?? null;

/* ---------- dibujo ---------- */
// Un segmento con volumen: trazo grueso sobre un borde del color del fondo,
// que separa el brazo del tronco cuando se cruzan. `part` da el color.
function limb(part, points, width) {
  const d = `M${points.map(p => p.join(',')).join('L')}`;
  return [
    s('path', { class: 'limb-edge', d, 'stroke-width': width + 4 }),
    s('path', { class: part, d, 'stroke-width': width }),
  ];
}

const GEAR = {
  plate: g => [
    s('circle', { class: 'plate', cx: g.at[0], cy: g.at[1], r: 21 }),
    s('circle', { class: 'hub', cx: g.at[0], cy: g.at[1], r: 4 }),
  ],
};

const leg = (hip, knee, ankle, toe) => [
  limb('shoe', [ankle, toe], 9),
  limb('skin', [knee, ankle], 12),
  limb('shorts', [hip, knee], 17),
].flat();

const arm = (shoulder, elbow, hand) => [
  limb('skin', [shoulder, elbow, hand], 10),
  s('path', { class: 'shirt', d: `M${shoulder}L${mid(shoulder, elbow)}`, 'stroke-width': 13 }),
].flat();

const mid = ([x1, y1], [x2, y2]) => [(x1 + x2) / 2, (y1 + y2) / 2];

function arrowPath([[x1, y1], [x2, y2]]) {
  const a = Math.atan2(y2 - y1, x2 - x1);
  const tip = da => `${(x2 - 10 * Math.cos(a + da)).toFixed(1)},${(y2 - 10 * Math.sin(a + da)).toFixed(1)}`;
  return s('path', { class: 'move', d: `M${x1},${y1}L${x2},${y2}M${tip(0.6)}L${x2},${y2}L${tip(-0.6)}` });
}

function drawPose(pose) {
  const j = pose.joints;
  return s('svg', { class: 'pose', viewBox: '0 0 200 200', role: 'img', 'aria-label': pose.label },
    s('line', { class: 'floor', x1: 14, x2: 186, y1: 187, y2: 187 }),
    s('g', { class: 'far', transform: 'translate(7 -3)' }, leg(j.hip, j.knee, j.ankle, j.toe)),
    limb('skin', [j.neck, j.head], 9),
    s('circle', { class: 'head', cx: j.head[0], cy: j.head[1], r: 12 }),
    limb('shirt', [j.shoulder, j.hip], 23),
    leg(j.hip, j.knee, j.ankle, j.toe),
    pose.gear.flatMap(g => GEAR[g.type](g)),
    arm(j.shoulder, j.elbow, j.hand),
    pose.arrow ? arrowPath(pose.arrow) : null);
}
