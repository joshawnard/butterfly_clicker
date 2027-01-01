import { createElement } from 'react';
import { render } from '@testing-library/react';

import ButterflySprite from '../components/ButterflySprite';
import {
  SPRITES,
  SPRITE_HALF_WIDTH,
  SPRITE_IDS,
  SPRITE_SIZE,
  butterflyPicture,
  raisedWings,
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

  test('pale-edged species have no dark outline', () => {
    for (const id of ['willow', 'turtlehead', 'lupine'] as const) {
      const { palette, open } = SPRITES[id];
      // The outermost wing pixels of the hindwing rows.
      for (const row of open.slice(8, 12)) {
        const n = parseInt(palette[row.replace(/\./g, '')[0]].slice(1), 16);
        const sum = (n >> 16) + ((n >> 8) & 255) + (n & 255);
        expect(sum, id).toBeGreaterThan(330);
      }
    }
  });

  test.each(SPRITE_IDS)('%s has matching wings and keeps its shape', (id) => {
    for (const frame of FRAMES) {
      const { width, height, data } = butterflyPicture(id, frame);
      expect([width, height]).toEqual([SPRITE_SIZE, SPRITE_SIZE]);
      SPRITES[id][frame].forEach((half, y) =>
        [...half].forEach((ch, x) => {
          const at = (y * width + x) * 4;
          const twin = (y * width + width - 1 - x) * 4;
          expect(data[at + 3]).toBe(ch === '.' ? 0 : 255);
          expect(data.slice(twin, twin + 4)).toEqual(data.slice(at, at + 4));
        })
      );
    }
  });
});

describe('raised wings', () => {
  test.each(SPRITE_IDS)(
    '%s keeps its own colours, in a narrower shape',
    (id) => {
      const { open } = SPRITES[id];
      const raised = raisedWings(open);
      const count = (rows: readonly string[]) =>
        rows.join('').replace(/[.]/g, '').length;
      raised.forEach((row, y) => {
        expect(row).toHaveLength(SPRITE_HALF_WIDTH);
        expect(row[7]).toBe(open[y][7]);
        for (const ch of row) expect(open[y] + '.').toContain(ch);
      });
      expect(count(raised)).toBeLessThan(count(open));
      expect(count(raised)).toBeGreaterThan(count(open) * 0.4);
    }
  );
});

describe('<ButterflySprite />', () => {
  test('renders an svg holding the picture', () => {
    const { container } = render(
      createElement(ButterflySprite, { id: 'milkweed' })
    );
    const svg = container.querySelector('svg');
    expect(svg).not.toBeNull();
    expect(svg).toHaveAttribute('viewBox', '0 0 16 16');
    expect(svg!.querySelectorAll('image')).toHaveLength(1);
  });

  test('animate stacks both frames', () => {
    const { container } = render(
      createElement(ButterflySprite, { id: 'lupine', animate: true })
    );
    expect(container.querySelector('image.bsprite-open')).not.toBeNull();
    expect(container.querySelector('image.bsprite-raised')).not.toBeNull();
  });
});
