import { projectMaterials, sampleLight } from './light.js';
import { materialGeometry } from './materials.js';

// Rotate around the midpoint of the material's left edge in its starting pose.
export function swingPose(piece, fraction) {
  if (!piece.swing) return piece;
  const start = (piece.rotation ?? 0) * Math.PI / 180;
  const sweep = piece.swing * fraction;
  const end = start + sweep * Math.PI / 180;
  const arm = piece.width / 2;
  return {
    ...piece,
    x: piece.x + arm * (Math.cos(end) - Math.cos(start)),
    y: piece.y + arm * (Math.sin(end) - Math.sin(start)),
    rotation: (piece.rotation ?? 0) + sweep,
  };
}

export function samplePass(pass) {
  const sources = sampleLight(pass.light, pass.materials);
  if (!pass.materials.some(piece => piece.swing)) return sources;

  // Sample the shutter interval and source together. Every source gets equal time.
  const repeats = Math.ceil((pass.motionSamples ?? 32) / sources.length);
  const count = repeats * sources.length;
  const samples = [];
  for (let i = 0; i < count; i++) {
    const cycle = Math.floor(i / sources.length);
    const source = sources[(i + cycle) % sources.length].light;
    const pose = pass.materials.map(piece => swingPose(piece, (i + 0.5) / count));
    const projected = projectMaterials(pose, source);
    samples.push({
      light: { ...source, intensity: source.intensity / repeats },
      materials: projected.map(piece => ({ ...piece, geometry: materialGeometry(piece) })),
    });
  }
  return samples;
}
