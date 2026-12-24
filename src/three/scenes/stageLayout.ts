import type { ObjectId } from '../../../content/schema';

type Point = [x: number, y: number, z: number];

/** Landscape or portrait: each has its own arrangement. */
export type StageShape = 'wide' | 'tall';

export const stageShape = (size: { width: number; height: number }): StageShape =>
  size.width < size.height ? 'tall' : 'wide';

/** Where each object floats. It fits in a square `size` across; `tilt` is in radians. */
export const SPOTS: Record<
  ObjectId,
  Record<StageShape, Point> & { size: number; tilt: number }
> = {
  poster: { wide: [-5.1, 3.7, -2.2], tall: [-2.1, 7.4, -1.6], size: 1.8, tilt: 0.08 },
  mind: { wide: [-2.6, 4, -2], tall: [0, 7.6, -1.6], size: 1.8, tilt: -0.05 },
  origin: { wide: [0, 3.8, -2.4], tall: [0, 5.4, -1.2], size: 1.9, tilt: 0.03 },
  eeg: { wide: [2.6, 4, -2], tall: [-2.1, 5.2, -1.2], size: 1.8, tilt: 0.05 },
  lantern: { wide: [5.1, 3.8, -1.6], tall: [2.1, 7.4, -1.6], size: 1.6, tilt: 0 },

  playthat: { wide: [-5, 1.5, -0.8], tall: [-2.1, 3.1, -0.8], size: 1.9, tilt: -0.06 },
  research: { wide: [-2.5, 1.8, -1], tall: [2.1, 5.2, -1.2], size: 1.8, tilt: 0.04 },
  obsidian: { wide: [0, 1.5, -0.6], tall: [0, 3.2, -0.8], size: 1.8, tilt: 0 },
  making: { wide: [2.5, 1.8, -1], tall: [-2.1, 0.9, 0], size: 1.9, tilt: -0.04 },
  aitalk: { wide: [5, 1.5, -0.8], tall: [2.1, 3.1, -0.8], size: 1.8, tilt: 0.07 },

  riding: { wide: [-5.3, -0.6, 0.4], tall: [0, 1, 0], size: 1.5, tilt: -0.05 },
  archive: { wide: [-3.4, -0.4, 0.2], tall: [-2.1, -4.6, 0.8], size: 1.5, tilt: 0.09 },
  letters: { wide: [3.4, -0.4, 0.2], tall: [2.1, 0.9, 0], size: 1.5, tilt: -0.05 },
  record: { wide: [5.4, -0.6, 0.4], tall: [2.1, -4.6, 0.8], size: 1.6, tilt: 0 },

  myth: { wide: [-4.3, -2.5, 1.2], tall: [0, -6.5, 0.8], size: 1.7, tilt: -0.08 },
  laptop: { wide: [4.3, -2.5, 1.2], tall: [0, -4.6, 0.8], size: 1.8, tilt: 0 },
};

/** What the camera keeps in view while nothing is selected. */
export const FRAME: Record<
  StageShape,
  { center: Point; halfWidth: number; halfHeight: number }
> = {
  wide: { center: [0, 0.7, 0], halfWidth: 6.8, halfHeight: 4.6 },
  tall: { center: [0, 0.5, 0], halfWidth: 3.4, halfHeight: 8.3 },
};
