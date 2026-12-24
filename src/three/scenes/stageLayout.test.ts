import { expect, it } from 'vitest';
import { FRAME, SPOTS, stageShape, type StageShape } from './stageLayout';

const spots = Object.entries(SPOTS);

it.each<StageShape>(['wide', 'tall'])(
  'keeps every object clear of the others and in frame (%s)',
  (shape) => {
    const { center, halfWidth, halfHeight } = FRAME[shape];
    spots.forEach(([id, spot], i) => {
      const [x, y] = spot[shape];
      expect(Math.abs(x) + spot.size / 2, id).toBeLessThanOrEqual(halfWidth);
      expect(
        Math.abs(y - center[1]) + spot.size / 2,
        id,
      ).toBeLessThanOrEqual(halfHeight);

      for (const [otherId, other] of spots.slice(i + 1)) {
        const [ox, oy] = other[shape];
        expect(
          Math.max(Math.abs(x - ox), Math.abs(y - oy)),
          `${id} / ${otherId}`,
        ).toBeGreaterThanOrEqual((spot.size + other.size) / 2);
      }
    });
  },
);

it('uses the tall arrangement on a phone', () => {
  expect(stageShape({ width: 390, height: 844 })).toBe('tall');
  expect(stageShape({ width: 1440, height: 900 })).toBe('wide');
});
