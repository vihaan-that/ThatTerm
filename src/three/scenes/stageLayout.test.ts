import { PerspectiveCamera, Vector3 } from 'three';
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

it.each([844, 664])('clears the header and the bottom edge at 390x%i', (height) => {
  // Where <CameraRig> rests: 45° field of view, 0.12 radians above the frame's centre.
  const camera = new PerspectiveCamera(45, 390 / height);
  const { center, halfWidth, halfHeight } = FRAME.tall;
  const target = new Vector3(...center);
  const distance =
    Math.max(halfHeight, halfWidth / camera.aspect) / Math.tan(Math.PI / 8);
  camera.position
    .setFromSphericalCoords(distance, Math.PI / 2 - 0.12, 0)
    .add(target);
  camera.lookAt(target);
  camera.updateMatrixWorld();

  const screenY = (x: number, y: number, z: number) =>
    ((1 - new Vector3(x, y, z).project(camera).y) / 2) * height;
  for (const [id, { tall, size }] of spots) {
    const [x, y, z] = tall;
    // The bar is 44px. Cutouts have a border, and a tab below.
    expect(screenY(x, y + size / 2 + 0.1, z), id).toBeGreaterThan(44 + 12);
    expect(screenY(x, y - size / 2 - 0.2, z), id).toBeLessThan(height - 20);
  }
});

it('uses the tall arrangement on a phone', () => {
  expect(stageShape({ width: 390, height: 844 })).toBe('tall');
  expect(stageShape({ width: 1440, height: 900 })).toBe('wide');
});
