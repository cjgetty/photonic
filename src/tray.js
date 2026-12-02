export function createMaterial(kind) {
  if (kind === 'fragment') {
    return { kind, x: 184, y: 110, width: 270, height: 110, rotation: -18, elevation: 6,
      transmission: 0.18, detailSeed: crypto.getRandomValues(new Uint32Array(1))[0] };
  }
  if (kind === 'loop') {
    return { kind, x: 300, y: 155, width: 270, height: 205, rotation: -27, elevation: 32, transmission: 0.04 };
  }
  return { kind, x: 72, y: 90, width: 370, height: 255, rotation: 12, elevation: 0, transmission: 0.12 };
}

export function scatterMaterials(materials, seed, width, height, region, spread = 1) {
  let state = seed >>> 0;
  function random() {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state / 4294967296;
  }
  const center = region === 'Left' ? 0.3 : region === 'Right' ? 0.7 : 0.5;
  for (const piece of materials) {
    const x = width * (center + (random() - 0.5) * 0.52 * spread) - piece.width / 2;
    const y = height * (0.5 + (random() - 0.5) * 0.58 * spread) - piece.height / 2;
    const rotation = Math.round(random() * 160 - 80);
    const elevation = piece.kind === 'screen' ? 0 : Math.round(random() * 65);
    if (!piece.locked) Object.assign(piece, { x, y, rotation, elevation });
  }
}
