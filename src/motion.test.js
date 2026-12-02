import { expect, test } from 'vitest';
import { sampledExposureAt } from './exposure.js';
import { samplePass, swingPose } from './motion.js';

const piece = { x: 10, y: 10, width: 20, height: 8, swing: 180, transmission: 0 };
const light = { mode: 'even', intensity: 1 };

test('a half turn carries the center to the other side of the pivot', () => {
  const end = swingPose(piece, 1);
  expect(end.x).toBeCloseTo(-10);
  expect(end.y).toBeCloseTo(10);
  expect(end.rotation).toBe(180);
});

test('a swept opaque shape partly exposes its path and preserves total dose outside it', () => {
  const samples = samplePass({ light, materials: [piece] });
  const trail = sampledExposureAt(20, 14, samples, 1);
  expect(trail).toBeGreaterThan(0);
  expect(trail).toBeLessThan(1);
  expect(sampledExposureAt(100, 100, samples, 2)).toBeCloseTo(2);
  expect(samplePass({ light, materials: [{ ...piece, swing: 0 }] })).toHaveLength(1);
});
