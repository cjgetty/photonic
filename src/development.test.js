import { expect, test } from 'vitest';
import { develop } from './development.js';

test('develops unexposed paper as white', () => {
  expect(develop(0)).toBe(255);
});

test('develops the four First Light exposures into their expected grays', () => {
  expect([1, 0.8, 0.5, 0.4].map((exposure) => develop(exposure))).toEqual([94, 115, 155, 171]);
});

test('higher sensitivity darkens exposed paper', () => {
  expect(develop(0.5, 2)).toBe(develop(1));
  expect(develop(0, 2)).toBe(255);
});

test('higher contrast moves tones away from mid-gray and preserves white', () => {
  expect(develop(1, 1, 2)).toBeLessThan(develop(1));
  expect(develop(0.4, 1, 2)).toBeGreaterThan(develop(0.4));
  expect(develop(0, 1, 2)).toBe(255);
});
