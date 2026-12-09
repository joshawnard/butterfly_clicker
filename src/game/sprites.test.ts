import { createElement } from 'react';
import { render } from '@testing-library/react';

import ButterflySprite from '../components/ButterflySprite';
import {
  SPRITES,
  SPRITE_HALF_WIDTH,
  SPRITE_IDS,
  SPRITE_SIZE,
  frameToRects,
} from './sprites';

const FRAMES = ['open', 'closed'] as const;

describe('sprites', () => {
  test('SPRITES has exactly the listed ids, in order', () => {
    expect(Object.keys(SPRITES)).toEqual([...SPRITE_IDS]);
    expect(SPRITE_IDS).toHaveLength(20);
  });

  test.each(SPRITE_IDS)('%s has both frames', (id) => {
    for (const frame of FRAMES) {
      expect(Array.isArray(SPRITES[id][frame])).toBe(true);
    }
  });

  test.each(SPRITE_IDS)('%s frames are 16 rows of 8 characters', (id) => {
    for (const frame of FRAMES) {
      const rows = SPRITES[id][frame];
      expect(rows).toHaveLength(SPRITE_SIZE);
      rows.forEach((row) => expect(row).toHaveLength(SPRITE_HALF_WIDTH));
    }
  });

  test.each(SPRITE_IDS)('%s only uses palette characters', (id) => {
    const { palette } = SPRITES[id];
    for (const frame of FRAMES) {
      for (const ch of SPRITES[id][frame].join('')) {
        if (ch !== '.') expect(palette, `char "${ch}"`).toHaveProperty(ch);
      }
    }
  });

  test.each(SPRITE_IDS)('%s palette values are hex colours', (id) => {
    for (const value of Object.values(SPRITES[id].palette)) {
      expect(value).toMatch(/^#[0-9a-f]{6}$/i);
    }
  });

  test.each(SPRITE_IDS)('%s has a positive size', (id) => {
    expect(SPRITES[id].size).toBeGreaterThan(0);
  });

  test('no two species share an identical open frame', () => {
    const seen = new Map<string, string>();
    for (const id of SPRITE_IDS) {
      const key = SPRITES[id].open.join('\n');
      expect(seen.get(key), `${id} duplicates ${seen.get(key)}`).toBe(
        undefined
      );
      seen.set(key, id);
    }
  });

  test('frameToRects mirrors rows and merges same-colour runs', () => {
    const rects = frameToRects(['k..aa..b'], {
      k: '#000000',
      a: '#111111',
      b: '#222222',
    });
    expect(rects).toEqual([
      { x: 0, y: 0, w: 1, fill: '#000000' },
      { x: 3, y: 0, w: 2, fill: '#111111' },
      { x: 7, y: 0, w: 2, fill: '#222222' },
      { x: 11, y: 0, w: 2, fill: '#111111' },
      { x: 15, y: 0, w: 1, fill: '#000000' },
    ]);
  });
});

describe('<ButterflySprite />', () => {
  test('renders an svg made of rects', () => {
    const { container } = render(
      createElement(ButterflySprite, { id: 'milkweed' })
    );
    const svg = container.querySelector('svg');
    expect(svg).not.toBeNull();
    expect(svg).toHaveAttribute('viewBox', '0 0 16 16');
    expect(svg!.querySelectorAll('rect').length).toBeGreaterThan(0);
  });

  test('animate stacks both frames', () => {
    const { container } = render(
      createElement(ButterflySprite, { id: 'lupine', animate: true })
    );
    expect(container.querySelector('.bsprite-open rect')).not.toBeNull();
    expect(container.querySelector('.bsprite-closed rect')).not.toBeNull();
  });
});
