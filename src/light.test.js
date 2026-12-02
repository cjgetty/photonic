import { expect, test } from 'vitest';
import { sampledExposureAt } from './exposure.js';
import { sampleLight } from './light.js';

const light = { mode: 'point', x: 0, y: 0, height: 240, radius: 80, intensity: 1 };

test('fine sampling preserves centered light and total intensity', () => {
  const samples = sampleLight({ ...light, quality: 'fine' }, []);
  expect(samples).toHaveLength(32);
  expect(samples.reduce((total, { light }) => total + light.intensity, 0)).toBe(1);
  expect(samples.reduce((total, { light }) => total + light.x, 0)).toBeCloseTo(0);
  expect(samples.reduce((total, { light }) => total + light.y, 0)).toBeCloseTo(0);
  expect(sampleLight(light, [])).toHaveLength(9);
  expect(sampleLight({ ...light, radius: 0, quality: 'fine' }, [])).toHaveLength(1);
});

test('fine sampling produces more partial-light levels along a raised shadow edge', () => {
  const material = { x: 96, y: 64, width: 192, height: 128, elevation: 120, transmission: 0 };

  function edgeLevels(quality) {
    const source = { ...light, quality };
    const blocked = sampleLight(source, [material]);
    const clear = sampleLight(source, []);
    const levels = new Set();

    for (let x = 112; x < 272; x++) {
      const fraction = sampledExposureAt(x, 250, blocked, 1) / sampledExposureAt(x, 250, clear, 1);
      if (fraction > 0 && fraction < 1) levels.add(Math.round(fraction * 100));
    }

    return levels.size;
  }

  expect(edgeLevels('fine')).toBeGreaterThan(edgeLevels('standard'));
});
