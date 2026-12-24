import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { detectTier } from './Stage';

const device = ({ media = '', webgl2 = true, cores = 8, saveData = false }) => {
  vi.stubGlobal('matchMedia', (query: string) => ({
    matches: media !== '' && query.includes(media),
  }));
  vi.stubGlobal('navigator', {
    hardwareConcurrency: cores,
    connection: { saveData },
  });
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(
    (webgl2 ? { getExtension: () => null } : null) as never,
  );
};

beforeEach(() => history.replaceState(null, '', '/'));
afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

it('picks a 3D tier for a capable device', () => {
  device({});
  expect(detectTier()).toBe('high');
  device({ cores: 4 });
  expect(detectTier()).toBe('mid');
  device({ media: 'pointer: coarse' });
  expect(detectTier()).toBe('low');
});

it('falls back to print without WebGL2, or when the reader asks for less', () => {
  device({ webgl2: false });
  expect(detectTier()).toBe('print');
  device({ media: 'prefers-reduced-motion' });
  expect(detectTier()).toBe('print');
  device({ saveData: true });
  expect(detectTier()).toBe('print');

  device({});
  history.replaceState(null, '', '/?print');
  expect(detectTier()).toBe('print');
});
