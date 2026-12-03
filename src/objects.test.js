import { expect, test } from 'vitest';
import { objects } from './objects.js';
import { createMaterial, randomPrint } from './tray.js';
import { materialGeometry, materialCoverage } from './materials.js';
import { sampleLight } from './light.js';
import { sampledExposureAt } from './exposure.js';

test('random prints draw distinct objects from the full library and replay a seed', () => {
  const seen = new Set();
  for (let seed = 0; seed < 80; seed++) {
    const print = randomPrint(seed);
    expect(randomPrint(seed)).toEqual(print);
    const kinds = print.materials.map(piece => piece.kind);
    expect(new Set(kinds).size).toBe(kinds.length);
    kinds.forEach(kind => seen.add(kind));
  }
  expect(seen).toEqual(new Set(Object.keys(objects)));
});

test('specimens transmit partial light and retain clear space around their features', () => {
  for (const kind of ['feather', 'leaf', 'lace', 'film', 'ticket', 'comb', 'key', 'spring']) {
    const material = createMaterial(kind, 4071);
    material.geometry = materialGeometry(material);
    const values = [];
    for (let y = 0; y < material.height; y += 3) {
      for (let x = 0; x < material.width; x += 3) {
        values.push(materialCoverage(material, x + material.x, y + material.y));
      }
    }
    expect(Math.min(...values)).toBe(0);
    expect(Math.max(...values)).toBeGreaterThan(0.5);
    expect(values.every(value => value >= 0 && value <= 1)).toBe(true);
    expect(values.some(value => value > 0.1 && value < 0.45)).toBe(true);
  }
});

test('a broad lamp widens the penumbra of a lifted key', () => {
  const light = { mode: 'point', x: 200, y: 150, height: 240, radius: 45, quality: 'fine', intensity: 1 };
  const key = { ...createMaterial('key', 22), x: 100, y: 100, transmission: 0 };
  const clear = sampleLight(light, []);
  function partialPixels(elevation) {
    const samples = sampleLight(light, [{ ...key, elevation }]);
    let count = 0;
    for (let y = 80; y < 220; y++) {
      const ratio = sampledExposureAt(238, y, samples, 1) / sampledExposureAt(238, y, clear, 1);
      if (ratio > 0.02 && ratio < 0.98) count++;
    }
    return count;
  }
  expect(partialPixels(45)).toBeGreaterThan(partialPixels(0));
});
