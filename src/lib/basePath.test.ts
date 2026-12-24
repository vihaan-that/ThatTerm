import { afterEach, expect, it, vi } from 'vitest';
import { asset } from './basePath';

afterEach(() => {
  vi.unstubAllEnvs();
});

it('serves from the root when no base path is set', () => {
  vi.stubEnv('NEXT_PUBLIC_BASE_PATH', undefined);
  expect(asset('props/mind.webp')).toBe('/assets/props/mind.webp');
});

it('prefixes the GitHub Pages base path', () => {
  vi.stubEnv('NEXT_PUBLIC_BASE_PATH', '/ThatTerm');
  expect(asset('props/mind.webp')).toBe('/ThatTerm/assets/props/mind.webp');
});
