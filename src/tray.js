import { objects } from './objects.js';

export function createMaterial(kind, detailSeed) {
  if (kind === 'fragment') {
    return { kind, x: 184, y: 110, width: 270, height: 110, rotation: -18, elevation: 6,
      transmission: 0.18, detailSeed: detailSeed ?? crypto.getRandomValues(new Uint32Array(1))[0] };
  }
  if (kind === 'loop') {
    return { kind, x: 300, y: 155, width: 270, height: 205, rotation: -27, elevation: 32, transmission: 0.04, softEdge: true };
  }
  if (kind === 'screen') return { kind, x: 72, y: 90, width: 370, height: 255, rotation: 12, elevation: 0, transmission: 0.12 };
  const [, width, height] = objects[kind];
  return { kind, x: 190, y: 180, width, height, rotation: 0, elevation: 8, transmission: 0.09,
    detailSeed: detailSeed ?? crypto.getRandomValues(new Uint32Array(1))[0] };
}

function seededRandom(seed) {
  let state = seed >>> 0;
  return () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

export function randomPrint(seed) {
  const random = seededRandom(seed);
  const integer = (min, max) => min + Math.floor(random() * (max - min + 1));
  const format = random() < 0.5 ? 'portrait' : 'landscape';
  const width = format === 'portrait' ? 640 : 800;
  const height = format === 'portrait' ? 800 : 640;
  const kinds = Object.keys(objects);
  const count = integer(1, 6);
  const materials = Array.from({ length: count }, (_, i) => {
    const [kind] = kinds.splice(integer(0, kinds.length - 1), 1);
    const piece = createMaterial(kind, integer(0, 0xffffffff));
    const size = i === 0 ? integer(235, 440) : integer(65, 330);
    piece.height = Math.round(size * piece.height / piece.width * (0.65 + random()));
    piece.width = size;
    piece.x = width * (i === 0 ? 0.3 + random() * 0.4 : random()) - size / 2;
    piece.y = height * (i === 0 ? 0.3 + random() * 0.4 : random()) - piece.height / 2;
    piece.rotation = integer(-180, 180);
    piece.transmission = integer(2, 54) / 100;
    piece.elevation = random() < 0.4 ? 0 : integer(1, 72);
    if (piece.kind === 'screen') piece.edgeLift = integer(0, 80);
    if (i === 0 && piece.kind === 'loop' && random() < 0.4) piece.swing = 5 * integer(4, 32);
    return piece;
  });
  return { format, materials, inputs: {
    seed, stock: random() < 0.65 ? 'fiber' : 'neutral',
    'light-mode': random() < 0.18 ? 'even' : 'point',
    'light-x': integer(15, 85), 'light-y': integer(15, 85),
    'light-radius': integer(0, 65), 'light-intensity': integer(17, 35) / 20,
    'light-quality': 'standard', 'exposure-time': integer(38, 80) / 20,
    'paper-contrast': integer(16, 31) / 20, 'paper-sensitivity': integer(18, 33) / 20,
  } };
}

export function scatterMaterials(materials, seed, width, height, region, spread = 1) {
  const random = seededRandom(seed);
  const center = region === 'Left' ? 0.3 : region === 'Right' ? 0.7 : 0.5;
  for (const piece of materials) {
    const x = width * (center + (random() - 0.5) * 0.52 * spread) - piece.width / 2;
    const y = height * (0.5 + (random() - 0.5) * 0.58 * spread) - piece.height / 2;
    const rotation = Math.round(random() * 160 - 80);
    const elevation = piece.kind === 'screen' ? 0 : Math.round(random() * 65);
    if (!piece.locked) Object.assign(piece, { x, y, rotation, elevation });
  }
}
