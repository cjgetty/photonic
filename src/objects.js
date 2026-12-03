// Masks describe how much light an object intercepts across its surface.
// Build them once per specimen so lamp and motion samples can share the detail.
export const objects = {
  loop: ['Broken wire loop', 270, 205],
  fragment: ['Torn fiber fragment', 270, 110],
  screen: ['Perforated sheet', 370, 255],
  feather: ['Split feather', 280, 92],
  leaf: ['Pressed leaf', 225, 125],
  lace: ['Scalloped lace', 290, 115],
  film: ['Film leader', 290, 90],
  ticket: ['Ticket stub', 205, 115],
  comb: ['Pocket comb', 235, 100],
  key: ['Cabinet key', 215, 85],
  spring: ['Bent wire spring', 245, 120],
};

const clamp = value => Math.max(0, Math.min(1, value));
const edge = (distance, width = 0.035) => clamp(0.5 + distance / width);
const repeat = value => Math.abs(value - Math.round(value));
const masks = new Map();
const resolution = 256;

function density(kind, x, y, phase) {
  const bend = 0.15 * Math.sin(2.9 * x + phase);
  const v = y - bend;
  const envelope = Math.max(0, 1 - x * x);
  switch (kind) {
    case 'feather': {
      const vane = 0.7 * envelope * (1 + 0.23 * x + 0.13 * Math.sign(v));
      const grain = 18 * x + 0.55 * Math.sin(9 * x + phase);
      const barbs = repeat(grain - 3.8 * Math.abs(v) + 0.33 * Math.sin(7 * v + phase));
      const splits = repeat(3.5 * x - 0.8 * Math.abs(v) + 0.23 * Math.sin(8 * x + phase));
      const shaft = edge(0.036 * (1.2 - x) - Math.abs(v));
      return Math.max(shaft, edge(vane - Math.abs(v), 0.075) *
        (0.28 + 0.63 * edge(barbs - 0.1, 0.18)) * edge(splits + 0.13 - Math.abs(v) * 0.35));
    }
    case 'leaf': {
      const margin = 0.77 * envelope * (1 - 0.22 * x) - Math.abs(v) + 0.025 * Math.sin(48 * x + phase);
      const veins = repeat(5 * x - 1.4 * Math.abs(v) - 0.58 * v * v + 0.17 * Math.sin(8 * x + phase));
      return edge(margin, 0.065) * (0.48 + 0.3 * edge(0.1 - veins, 0.12) +
        0.2 * edge(0.045 - Math.abs(v)));
    }
    case 'lace': {
      const hem = 0.72 + 0.14 * Math.cos(16 * x + phase) - Math.abs(v);
      const thread = Math.min(repeat(7 * x + 2.5 * v + phase), repeat(7 * x - 2.5 * v + phase));
      return edge(hem) * Math.max(edge(0.09 - thread, 0.12), edge(0.095 - hem));
    }
    case 'film': {
      const ay = Math.abs(v);
      const hole = Math.min(0.21 - repeat(7 * x + phase), 0.12 - Math.abs(ay - 0.66));
      const frame = Math.min(0.46 - repeat(2.6 * x + phase), 0.43 - ay);
      return edge(0.87 - ay) * (1 - edge(hole)) * (0.68 - 0.4 * edge(frame));
    }
    case 'ticket': {
      const scallop = 0.085 * Math.cos(28 * y + phase);
      const border = Math.min(0.9 - Math.abs(x) + scallop, 0.84 - Math.abs(y));
      const punch = Math.hypot((x + 0.65) * 1.8, y) - 0.22;
      const tear = Math.max(Math.abs(x - 0.37) - 0.012, repeat(y * 5) - 0.27);
      return edge(border) * edge(punch) * edge(tear) * (0.84 + 0.08 * Math.sin(3 * x + phase));
    }
    case 'comb': {
      const spine = edge(0.2 - Math.abs(y + 0.57));
      const t = clamp((y + 0.4) / 1.2);
      const teeth = edge(0.26 - 0.15 * t - repeat(x * 12 + phase), 0.13);
      return Math.max(spine, teeth * edge(y + 0.59) * edge(0.79 - y - 0.16 * x * x));
    }
    case 'key': {
      const ring = Math.hypot((x + 0.57) * 2.4, y);
      const bow = edge(0.83 - ring) * edge(ring - 0.52);
      const shank = edge(x + 0.29) * edge(0.13 - Math.abs(y));
      const bit = edge(x - 0.46) * edge(y) * edge(0.49 + 0.14 * Math.cos(x * 32 + phase) - y);
      return Math.max(bow, shank, bit);
    }
    case 'spring': {
      // Two sides of each wire turn meet at the top and bottom of an ellipse.
      const turns = 6 + Math.floor(phase);
      const h = Math.max(-1, Math.min(1, v / 0.75));
      const angle = Math.asin(h) / (2 * Math.PI);
      const lean = 0.61 * Math.sqrt(1 - h * h);
      const across = x * turns + phase;
      const wire = Math.min(repeat(across - angle - lean), repeat(across - 0.5 + angle + lean));
      return edge(0.084 - wire, 0.11) * edge(0.77 - Math.abs(v));
    }
  }
}

export function specimenMask(kind, seed = 0) {
  if (!Object.hasOwn(objects, kind) || ['loop', 'screen', 'fragment'].includes(kind)) return null;
  const key = kind + '/' + seed;
  if (masks.has(key)) return masks.get(key);
  const values = new Uint8Array(resolution * resolution);
  const phase = (seed % 65521) / 65521 * 2 * Math.PI;
  for (let row = 1; row < resolution - 1; row++) {
    for (let col = 1; col < resolution - 1; col++) {
      const x = 2 * col / (resolution - 1) - 1;
      const y = 2 * row / (resolution - 1) - 1;
      values[row * resolution + col] = Math.round(255 * density(kind, x, y, phase) *
        edge(0.99 - Math.abs(x), 0.023));
    }
  }
  if (masks.size >= 64) masks.delete(masks.keys().next().value);
  masks.set(key, values);
  return values;
}

export function sampleMask(mask, u, v) {
  const x = (u + 1) * 0.5 * (resolution - 1);
  const y = (v + 1) * 0.5 * (resolution - 1);
  const col = Math.floor(x), row = Math.floor(y);
  const i = row * resolution + col;
  const fx = x - col, fy = y - row;
  const right = Math.min(col + 1, resolution - 1) - col;
  const below = row < resolution - 1 ? resolution : 0;
  return ((1 - fy) * ((1 - fx) * mask[i] + fx * mask[i + right]) +
    fy * ((1 - fx) * mask[i + below] + fx * mask[i + below + right])) / 255;
}
