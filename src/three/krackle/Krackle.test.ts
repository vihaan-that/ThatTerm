import { CatmullRomCurve3, Vector3 } from 'three';
import { expect, it } from 'vitest';
import { layoutKrackle, MAX_RADIUS, MIN_RADIUS } from './Krackle';

const curve = new CatmullRomCurve3([
  new Vector3(-1, 0, 0),
  new Vector3(0, 1, 0),
  new Vector3(1, 0, 0),
]);

it('makes many specks and a few big dots, the same every time', () => {
  const { matrices } = layoutKrackle([curve], 1000);
  const radii = Array.from({ length: 1000 }, (_, i) => matrices[i * 16]).sort(
    (a, b) => a - b,
  );
  expect(radii[0]).toBeGreaterThanOrEqual(Math.fround(MIN_RADIUS));
  expect(radii[999]).toBeCloseTo(MAX_RADIUS);
  expect(radii[500]).toBeLessThan(MAX_RADIUS / 4);
  expect(layoutKrackle([curve], 1000).matrices).toEqual(matrices);
});

it('has nothing to lay out in the print edition', () => {
  expect(layoutKrackle([curve], 0).seeds).toHaveLength(0);
});
