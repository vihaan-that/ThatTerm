import { existsSync, readdirSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { issue } from './issue';

const { objects, projects } = issue;

describe('objects', () => {
  it('has 13 counted objects and 3 easter eggs, with unique ids', () => {
    expect(objects.filter((o) => !o.hidden)).toHaveLength(13);
    expect(objects.filter((o) => o.hidden).map((o) => o.id)).toEqual([
      'poster',
      'lantern',
      'record',
    ]);
    expect(new Set(objects.map((o) => o.id)).size).toBe(16);
  });

  it.each(objects)('$id is a hook: 1-2 balloons, 40 words at most', (o) => {
    expect(o.balloons.length).toBeGreaterThan(0);
    expect(o.balloons.length).toBeLessThanOrEqual(2);
    expect(o.balloons.join(' ').split(/\s+/).length).toBeLessThanOrEqual(40);
  });
});

it('points every piece of art at a real file with alt text, and uses every prop', () => {
  const art = [issue.cover.art, ...objects.flatMap((o) => o.art ?? [])];
  for (const { src, alt } of art) {
    expect(existsSync(`public/assets/${src}`), src).toBe(true);
    expect(alt.trim(), src).not.toBe('');
  }
  const used = new Set(art.map((a) => a.src));
  const props = readdirSync('public/assets/props').filter((f) =>
    f.endsWith('.webp'),
  );
  for (const file of props) expect(used).toContain(`props/${file}`);
});

describe('projects', () => {
  it.each(projects)('$id is either linked or private, and has an object', (p) => {
    expect(Boolean(p.href)).toBe(!p.private);
    const object = objects.find((o) => o.id === p.id);
    expect(object).toBeDefined();
    expect(object?.action?.href).toBe(p.href);
  });

  it('has exactly one lead', () => {
    expect(projects.filter((p) => p.lead)).toHaveLength(1);
  });

  it('keeps Bedridden Riot off the site', () => {
    expect(issue.bedriddenRiot.featured).toBe(false);
    expect(JSON.stringify(issue)).not.toMatch(/bedridden riot/i);
  });
});

it('credits the Spider-Punk art', () => {
  expect(issue.letters.colophon).toContain(
    'Spider-Punk art © Marvel, a tribute',
  );
});
