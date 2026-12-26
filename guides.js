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
  {
    name: 'Press banca',
    muscles: ['Pectorales', 'Tríceps', 'Hombros'],
    steps: [
      'Acuéstate con los ojos bajo la barra, pies firmes en el suelo y escápulas juntas.',
      'Toma la barra un poco más ancho que los hombros y sácala del soporte con los brazos estirados.',
      'Baja controlado hasta tocar la parte media del pecho, con los codos a unos 45° del tronco.',
      'Empuja hacia arriba hasta estirar los brazos, sin despegar la cadera del banco.',
    ],
    mistake: 'Rebotar la barra en el pecho o abrir los codos a 90°. Si vas pesado, pide ayuda o usa topes.',
    poses: [
      {
        label: 'Arriba', view: 'side',
        joints: {
          head: [36, 118], neck: [51, 119], shoulder: [62, 120], elbow: [69, 92], hand: [66, 64],
          hip: [108, 121], knee: [146, 138], ankle: [146, 178], toe: [166, 181],
        },
        gear: [
          { type: 'bench', x1: 28, x2: 122, y: 137 },
          { type: 'plate', at: [66, 64] },
        ],
      },
      {
        label: 'Al pecho', view: 'side',
        joints: {
          head: [36, 118], neck: [51, 119], shoulder: [62, 120], elbow: [78, 127], hand: [77, 101],
          hip: [108, 121], knee: [146, 138], ankle: [146, 178], toe: [166, 181],
        },
        gear: [
          { type: 'bench', x1: 28, x2: 122, y: 137 },
          { type: 'plate', at: [77, 101] },
        ],
        arrow: [[130, 50], [130, 95]],
      },
    ],
  },
  {
    name: 'Peso muerto',
    muscles: ['Glúteos', 'Isquiotibiales', 'Espalda'],
    steps: [
      'Párate con la barra sobre la mitad del pie, casi tocando las canillas.',
      'Baja la cadera, toma la barra por fuera de las piernas y deja la espalda recta.',
      'Aprieta el abdomen y empuja el suelo con las piernas. La barra sube pegada al cuerpo.',
      'Termina de pie, con cadera y rodillas extendidas. Baja por el mismo camino.',
    ],
    mistake: 'Redondear la espalda o subir la cadera antes que la barra.',
    poses: [
      {
        label: 'Desde el suelo', view: 'side',
        joints: {
          head: [127, 90], neck: [111, 103], shoulder: [106, 107], elbow: [111, 136], hand: [105, 163],
          hip: [66, 129], knee: [107, 140], ankle: [95, 178], toe: [115, 181],
        },
        gear: [
          { type: 'plate', at: [105, 164] },
        ],
      },
      {
        label: 'De pie', view: 'side',
        joints: {
          head: [104, 27], neck: [100, 45], shoulder: [99, 51], elbow: [98, 80], hand: [105, 107],
          hip: [97, 97], knee: [102, 139], ankle: [95, 178], toe: [115, 181],
        },
        gear: [
          { type: 'plate', at: [105, 107] },
        ],
        arrow: [[155, 140], [155, 80]],
      },
    ],
  },
  {
    name: 'Press militar',
    muscles: ['Hombros', 'Tríceps', 'Abdomen'],
    steps: [
      'De pie, con la barra sobre la parte alta del pecho y las manos apenas más anchas que los hombros.',
      'Aprieta glúteos y abdomen para no arquear la espalda.',
      'Empuja la barra en línea recta. Lleva la cabeza un poco atrás para dejarla pasar.',
      'Termina con los brazos estirados y la barra sobre la mitad del pie. Baja controlado.',
    ],
    mistake: 'Arquear la zona lumbar para ayudarse a subir el peso.',
    poses: [
      {
        label: 'En los hombros', view: 'side', scale: 0.84,
        joints: {
          head: [100, 27], neck: [99, 45], shoulder: [98, 51], elbow: [116, 74], hand: [115, 46],
          hip: [97, 97], knee: [102, 139], ankle: [95, 178], toe: [115, 181],
        },
        gear: [
          { type: 'plate', at: [115, 46] },
        ],
      },
      {
        label: 'Arriba', view: 'side', scale: 0.84,
        joints: {
          head: [103, 27], neck: [100, 45], shoulder: [98, 51], elbow: [105, 23], hand: [102, -5],
          hip: [97, 97], knee: [102, 139], ankle: [95, 178], toe: [115, 181],
        },
        gear: [
          { type: 'plate', at: [102, -5] },
        ],
        arrow: [[155, 60], [155, 5]],
      },
    ],
  },
  {
    name: 'Remo con barra',
    muscles: ['Dorsales', 'Espalda media', 'Bíceps'],
    steps: [
      'Toma la barra al ancho de los hombros y dobla un poco las rodillas.',
      'Inclina el tronco llevando la cadera atrás, con la espalda recta y los brazos estirados.',
      'Lleva la barra hacia el abdomen, con los codos pegados al cuerpo y hacia atrás.',
      'Junta las escápulas un instante y baja controlado, sin mover el tronco.',
    ],
    mistake: 'Levantar el tronco en cada repetición para darse impulso.',
    poses: [
      {
        label: 'Brazos estirados', view: 'side',
        joints: {
          head: [135, 63], neck: [120, 75], shoulder: [114, 79], elbow: [109, 108], hand: [114, 135],
          hip: [76, 104], knee: [100, 138], ankle: [95, 178], toe: [115, 181],
        },
        gear: [
          { type: 'plate', at: [114, 135] },
        ],
      },
      {
        label: 'Al abdomen', view: 'side',
        joints: {
          head: [135, 63], neck: [120, 75], shoulder: [114, 79], elbow: [86, 85], hand: [102, 108],
          hip: [76, 104], knee: [100, 138], ankle: [95, 178], toe: [115, 181],
        },
        gear: [
          { type: 'plate', at: [102, 108] },
        ],
        arrow: [[160, 150], [160, 100]],
      },
    ],
  },
  {
    name: 'Dominadas',
    muscles: ['Dorsales', 'Bíceps', 'Espalda media'],
    steps: [
      'Cuélgate de la barra con las palmas hacia adelante, un poco más ancho que los hombros.',
      'Baja los hombros y aprieta el abdomen antes de tirar.',
      'Lleva los codos hacia abajo hasta que el mentón pase la barra.',
      'Baja controlado hasta estirar los brazos.',
    ],
    mistake: 'Balancear las piernas o hacer solo medio recorrido. Si aún no te sale, usa banda o máquina asistida.',
    poses: [
      {
        label: 'Colgado', view: 'front', scale: 0.8,
        joints: {
          head: [100, 18], neck: [100, 34], hip: [100, 86],
          shoulderL: [83, 43], shoulderR: [117, 43], elbowL: [69, 17], elbowR: [131, 17], handL: [60, -9], handR: [140, -9],
          kneeL: [91, 126], kneeR: [109, 126], ankleL: [91, 160], ankleR: [109, 160], toeL: [89, 171], toeR: [111, 171],
        },
        gear: [
          { type: 'frame', points: [[22, 187], [22, -10]] },
          { type: 'frame', points: [[178, 187], [178, -10]] },
          { type: 'bar', points: [[22, -10], [178, -10]] },
        ],
      },
      {
        label: 'Mentón sobre la barra', view: 'front', scale: 0.8,
        joints: {
          head: [100, -26], neck: [100, -10], hip: [100, 42],
          shoulderL: [83, -1], shoulderR: [117, -1], elbowL: [62, 19], elbowR: [138, 19], handL: [60, -9], handR: [140, -9],
          kneeL: [91, 82], kneeR: [109, 82], ankleL: [91, 116], ankleR: [109, 116], toeL: [89, 127], toeR: [111, 127],
        },
        gear: [
          { type: 'frame', points: [[22, 187], [22, -10]] },
          { type: 'frame', points: [[178, 187], [178, -10]] },
          { type: 'bar', points: [[22, -10], [178, -10]] },
        ],
        arrow: [[150, 120], [150, 65]],
      },
    ],
  },
  {
    name: 'Jalón al pecho',
    muscles: ['Dorsales', 'Bíceps', 'Espalda media'],
    steps: [
      'Ajusta el rodillo sobre los muslos y toma la barra más ancho que los hombros.',
      'Saca el pecho e inclínate apenas hacia atrás.',
      'Baja la barra hasta la parte alta del pecho, llevando los codos hacia abajo.',
      'Sube controlado hasta estirar los brazos.',
    ],
    mistake: 'Tirar la barra detrás de la nuca o balancear el tronco.',
    poses: [
      {
        label: 'Arriba', view: 'front',
        joints: {
          head: [100, 64], neck: [100, 80], hip: [100, 136],
          shoulderL: [83, 90], shoulderR: [117, 90], elbowL: [64, 68], elbowR: [136, 68], handL: [58, 41], handR: [142, 41],
          kneeL: [82, 147], kneeR: [118, 147], ankleL: [82, 178], ankleR: [118, 178], toeL: [79, 182], toeR: [121, 182],
        },
        gear: [
          { type: 'frame', points: [[100, 187], [100, 150]] },
          { type: 'frame', points: [[40, 10], [160, 10]] },
          { type: 'cable', points: [[100, 10], [100, 41]] },
          { type: 'bench', x1: 76, x2: 124, y: 154 },
          { type: 'bar', points: [[42, 41], [158, 41]] },
        ],
      },
      {
        label: 'Al pecho', view: 'front',
        joints: {
          head: [100, 64], neck: [100, 80], hip: [100, 136],
          shoulderL: [83, 90], shoulderR: [117, 90], elbowL: [72, 117], elbowR: [128, 117], handL: [58, 93], handR: [142, 93],
          kneeL: [82, 147], kneeR: [118, 147], ankleL: [82, 178], ankleR: [118, 178], toeL: [79, 182], toeR: [121, 182],
        },
        gear: [
          { type: 'frame', points: [[100, 187], [100, 150]] },
          { type: 'frame', points: [[40, 10], [160, 10]] },
          { type: 'cable', points: [[100, 10], [100, 93]] },
          { type: 'bench', x1: 76, x2: 124, y: 154 },
          { type: 'bar', points: [[42, 93], [158, 93]] },
        ],
        arrow: [[178, 45], [178, 90]],
      },
    ],
  },
  {
    name: 'Prensa',
    muscles: ['Cuádriceps', 'Glúteos'],
    steps: [
      'Apoya toda la espalda y la cadera en el respaldo. Pies al ancho de los hombros, en el centro de la plataforma.',
      'Suelta los seguros con las piernas casi extendidas, sin trabar las rodillas.',
      'Baja controlado hasta que las rodillas queden cerca de los 90°.',
      'Empuja con todo el pie hasta casi extender las piernas. Al terminar, vuelve a poner los seguros antes de sacar los pies.',
    ],
    mistake: 'Bajar tanto que la cadera se despegue del respaldo, o trabar las rodillas arriba.',
    poses: [
      {
        label: 'Piernas extendidas', view: 'side',
        joints: {
          head: [28, 97], neck: [40, 111], shoulder: [44, 116], elbow: [58, 141], hand: [82, 156],
          hip: [75, 150], knee: [104, 120], ankle: [133, 92], toe: [119, 78],
        },
        gear: [
          { type: 'frame', points: [[46, 146], [46, 187]] },
          { type: 'frame', points: [[88, 168], [88, 187]] },
          { type: 'pad', points: [[16, 110], [31, 128], [62, 163], [94, 168]] },
          { type: 'platform', points: [[160, 99], [116, 55]] },
        ],
      },
      {
        label: 'Rodillas flexionadas', view: 'side',
        joints: {
          head: [28, 97], neck: [40, 111], shoulder: [44, 116], elbow: [58, 141], hand: [82, 156],
          hip: [75, 150], knee: [70, 108], ankle: [109, 116], toe: [95, 102],
        },
        gear: [
          { type: 'frame', points: [[46, 146], [46, 187]] },
          { type: 'frame', points: [[88, 168], [88, 187]] },
          { type: 'pad', points: [[16, 110], [31, 128], [62, 163], [94, 168]] },
          { type: 'platform', points: [[136, 123], [92, 79]] },
        ],
        arrow: [[182, 72], [150, 104]],
      },
    ],
  },
  {
    name: 'Hip thrust',
    muscles: ['Glúteos', 'Isquiotibiales'],
    steps: [
      'Apoya la parte alta de la espalda en el banco y la barra sobre la cadera, con una almohadilla.',
      'Pies al ancho de la cadera, de modo que arriba las canillas queden verticales.',
      'Sube la cadera empujando con los talones hasta alinear hombros, cadera y rodillas.',
      'Aprieta los glúteos un segundo y baja controlado.',
    ],
    mistake: 'Arquear la zona lumbar arriba en vez de apretar los glúteos.',
    poses: [
      {
        label: 'Cadera abajo', view: 'side',
        joints: {
          head: [44, 106], neck: [54, 121], shoulder: [58, 128], elbow: [67, 155], hand: [94, 147],
          hip: [88, 163], knee: [125, 144], ankle: [146, 178], toe: [166, 181],
        },
        gear: [
          { type: 'bench', x1: 20, x2: 64, y: 147 },
          { type: 'plate', at: [94, 147] },
        ],
      },
      {
        label: 'Cadera arriba', view: 'side',
        joints: {
          head: [33, 122], neck: [49, 128], shoulder: [58, 130], elbow: [86, 137], hand: [106, 117],
          hip: [104, 133], knee: [146, 138], ankle: [146, 178], toe: [166, 181],
        },
        gear: [
          { type: 'bench', x1: 20, x2: 64, y: 147 },
          { type: 'plate', at: [106, 117] },
        ],
        arrow: [[176, 150], [176, 100]],
      },
    ],
  },
  {
    name: 'Curl de bíceps',
    muscles: ['Bíceps', 'Antebrazos'],
    steps: [
      'De pie, con una mancuerna en cada mano, brazos estirados y palmas hacia adelante.',
      'Pega los codos al costado del cuerpo.',
      'Sube las mancuernas doblando solo los codos.',
      'Baja lento hasta estirar los brazos.',
    ],
    mistake: 'Mover los codos hacia adelante o balancear la espalda.',
    poses: [
      {
        label: 'Abajo', view: 'side',
        joints: {
          head: [102, 27], neck: [99, 45], shoulder: [98, 51], elbow: [97, 80], hand: [104, 107],
          hip: [97, 97], knee: [102, 139], ankle: [95, 178], toe: [115, 181],
        },
        gear: [
          { type: 'dumbbell', at: [104, 107] },
        ],
      },
      {
        label: 'Arriba', view: 'side',
        joints: {
          head: [102, 27], neck: [99, 45], shoulder: [98, 51], elbow: [98, 80], hand: [117, 61],
          hip: [97, 97], knee: [102, 139], ankle: [95, 178], toe: [115, 181],
        },
        gear: [
          { type: 'dumbbell', at: [117, 61] },
        ],
        arrow: [[150, 115], [150, 65]],
      },
    ],
  },
  {
    name: 'Extensión de tríceps',
    muscles: ['Tríceps'],
    steps: [
      'De pie frente a la polea alta, toma la barra o la cuerda con las manos al ancho de los hombros.',
      'Pega los codos al costado e inclina apenas el tronco.',
      'Empuja hacia abajo hasta estirar los brazos, moviendo solo los antebrazos.',
      'Sube controlado hasta que los codos queden cerca de los 90°.',
    ],
    mistake: 'Separar los codos del cuerpo o empujar con los hombros.',
    poses: [
      {
        label: 'Codos flexionados', view: 'side',
        joints: {
          head: [93, 27], neck: [88, 45], shoulder: [86, 51], elbow: [86, 80], hand: [112, 70],
          hip: [80, 97], knee: [85, 139], ankle: [78, 178], toe: [98, 181],
        },
        gear: [
          { type: 'frame', points: [[165, 187], [165, 12], [118, 12]] },
          { type: 'cable', points: [[118, 12], [112, 70]] },
          { type: 'grip', at: [112, 70] },
        ],
      },
      {
        label: 'Brazos extendidos', view: 'side',
        joints: {
          head: [93, 27], neck: [88, 45], shoulder: [86, 51], elbow: [86, 80], hand: [97, 106],
          hip: [80, 97], knee: [85, 139], ankle: [78, 178], toe: [98, 181],
        },
        gear: [
          { type: 'frame', points: [[165, 187], [165, 12], [118, 12]] },
          { type: 'cable', points: [[118, 12], [97, 106]] },
          { type: 'grip', at: [97, 106] },
        ],
        arrow: [[140, 70], [140, 115]],
      },
    ],
  },
  {
    name: 'Elevaciones laterales',
    muscles: ['Hombros'],
    steps: [
      'De pie, con una mancuerna en cada mano a los costados y los codos apenas doblados.',
      'Sube los brazos hacia los lados hasta la altura de los hombros.',
      'Haz una pausa corta arriba, sin encoger los hombros.',
      'Baja lento, sin dejar caer el peso.',
    ],
    mistake: 'Usar demasiado peso y balancear el cuerpo para subirlo.',
    poses: [
      {
        label: 'Abajo', view: 'front',
        joints: {
          head: [100, 27], neck: [100, 44], hip: [100, 97],
          shoulderL: [83, 54], shoulderR: [117, 54], elbowL: [76, 82], elbowR: [124, 82], handL: [74, 110], handR: [126, 110],
          kneeL: [90, 138], kneeR: [110, 138], ankleL: [88, 178], ankleR: [112, 178], toeL: [84, 182], toeR: [116, 182],
        },
        gear: [
          { type: 'dumbbell', at: [74, 110] },
          { type: 'dumbbell', at: [126, 110] },
        ],
      },
      {
        label: 'A la altura del hombro', view: 'front',
        joints: {
          head: [100, 27], neck: [100, 44], hip: [100, 97],
          shoulderL: [83, 54], shoulderR: [117, 54], elbowL: [55, 58], elbowR: [145, 58], handL: [28, 56], handR: [172, 56],
          kneeL: [90, 138], kneeR: [110, 138], ankleL: [88, 178], ankleR: [112, 178], toeL: [84, 182], toeR: [116, 182],
        },
        gear: [
          { type: 'dumbbell', at: [28, 56] },
          { type: 'dumbbell', at: [172, 56] },
        ],
        arrow: [[172, 115], [172, 75]],
      },
    ],
  },
];

const guideFor = name => GUIDES.find(g => normName(g.name) === normName(name)) ?? null;

/* ---------- dibujo ---------- */
const line = points => `M${points.map(p => p.join(',')).join('L')}`;

// Un segmento con volumen: trazo grueso sobre un borde del color del fondo,
// que separa el brazo del tronco cuando se cruzan. `part` da el color.
function limb(part, points, width) {
  const d = line(points);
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
  dumbbell: g => [s('circle', { class: 'plate solid', cx: g.at[0], cy: g.at[1], r: 10 })],
  grip: g => [s('circle', { class: 'hub', cx: g.at[0], cy: g.at[1], r: 6 })],
  bar: g => [s('path', { class: 'bar', d: line(g.points) })],
  bench: g => [
    s('path', { class: 'frame', d: `M${g.x1 + 12},${g.y}V187M${g.x2 - 12},${g.y}V187` }),
    s('path', { class: 'pad', d: line([[g.x1, g.y], [g.x2, g.y]]) }),
  ],
  pad: g => [s('path', { class: 'pad', d: line(g.points) })],
  platform: g => [s('path', { class: 'platform', d: line(g.points) })],
  frame: g => [s('path', { class: 'frame', d: line(g.points) })],
  cable: g => [s('path', { class: 'cable', d: line(g.points) })],
};
// Lo que va detrás del cuerpo; el resto se dibuja delante.
const BEHIND = ['bench', 'pad', 'platform', 'frame', 'cable'];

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

const head = j => [
  limb('skin', [j.neck, j.head], 9),
  s('circle', { class: 'head', cx: j.head[0], cy: j.head[1], r: 12 }),
].flat();

function sideBody(j) {
  return [
    s('g', { class: 'far', transform: 'translate(7 -3)' }, leg(j.hip, j.knee, j.ankle, j.toe)),
    head(j),
    limb('shirt', [j.shoulder, j.hip], 23),
    leg(j.hip, j.knee, j.ankle, j.toe),
  ].flat();
}

function frontBody(j) {
  const [hx, hy] = j.hip;
  return [
    leg([hx - 9, hy], j.kneeL, j.ankleL, j.toeL),
    leg([hx + 9, hy], j.kneeR, j.ankleR, j.toeR),
    limb('shoe', [j.ankleL, j.toeL], 11),
    limb('shoe', [j.ankleR, j.toeR], 11),
    head(j),
    s('path', { class: 'shirt torso', d: `${line([j.shoulderL, j.shoulderR, [hx + 11, hy], [hx - 11, hy]])}Z`, 'stroke-width': 12 }),
  ].flat();
}

function drawPose(pose) {
  const j = pose.joints, side = pose.view === 'side', k = pose.scale ?? 1;
  const gear = behind => pose.gear.filter(g => BEHIND.includes(g.type) === behind).flatMap(g => GEAR[g.type](g));
  return s('svg', { class: 'pose', viewBox: '0 0 200 200', role: 'img', 'aria-label': pose.label },
    s('line', { class: 'floor', x1: 14, x2: 186, y1: 187, y2: 187 }),
    // La escala se aplica desde el suelo, para que los pies no se despeguen.
    s('g', { transform: `translate(100 187) scale(${k}) translate(-100 -187)` },
      gear(true),
      side ? sideBody(j) : frontBody(j),
      gear(false),
      side ? arm(j.shoulder, j.elbow, j.hand)
        : [arm(j.shoulderL, j.elbowL, j.handL), arm(j.shoulderR, j.elbowR, j.handR)].flat(),
      pose.arrow ? arrowPath(pose.arrow) : null));
}
