import { paint, sideBySide, toPng } from './shading';

const palette = { r: '#c83c30', w: '#f8f4e8', g: 'rgba(160, 140, 110, 0.28)' };
const block = Array.from({ length: 8 }, () => 'rrrrrrrr');
const pixel = (p: ReturnType<typeof paint>, x: number, y: number) => [
  ...p.data.slice((y * p.width + x) * 4, (y * p.width + x) * 4 + 4),
];
const light = ([r, g, b]: number[]) => r + g + b;

describe('shading', () => {
  test('keeps every pixel of the drawing', () => {
    const p = paint(block, palette);
    expect([p.width, p.height]).toEqual([8, 8]);
  });

  test('a flat colour gains a ramp, lit from the top left', () => {
    const p = paint(block, palette);
    const shades = new Set<string>();
    for (let i = 0; i < p.data.length; i += 4)
      shades.add(p.data.slice(i, i + 3).join());
    expect(shades.size).toBeGreaterThanOrEqual(5);
    expect(light(pixel(p, 0, 0))).toBeGreaterThan(light(pixel(p, 7, 7)));
  });

  test('the ramp travels in hue: red is orange in light, crimson in shade', () => {
    const p = paint(block, palette);
    const [, litGreen, litBlue] = pixel(p, 0, 0);
    const [, shadeGreen, shadeBlue] = pixel(p, 7, 7);
    expect(litGreen).toBeGreaterThan(litBlue);
    expect(shadeBlue).toBeGreaterThan(shadeGreen);
  });

  test('no hard outline: the darkest shade is still a colour, not black', () => {
    const p = paint(block, palette);
    const drawn = light([0xc8, 0x3c, 0x30]);
    for (let i = 0; i < 8; i++)
      expect(light(pixel(p, 7, i))).toBeGreaterThan(drawn * 0.5);
  });

  test('clear stays clear, and see-through colours keep their alpha', () => {
    const p = paint(['.g'], palette);
    expect(pixel(p, 0, 0)[3]).toBe(0);
    expect(pixel(p, 1, 0)).toEqual([160, 140, 110, 71]);
  });

  test('flat drawings keep their colours', () => {
    const p = paint(['ww', 'ww'], palette, { flat: true });
    expect(pixel(p, 1, 1)).toEqual([248, 244, 232, 255]);
  });

  test('a row of pictures stands on one line', () => {
    const tall = paint(['w', 'w'], palette);
    const short = paint(['w'], palette);
    const row = sideBySide([tall, short], 1);
    expect([row.width, row.height]).toEqual([4, 2]);
    expect(pixel(row, 2, 0)[3]).toBe(0);
    expect(pixel(row, 2, 1)[3]).toBe(255);
  });

  test('writes a PNG', () => {
    const bytes = atob(toPng(paint(['w'], palette)).split(',')[1]);
    expect(bytes.slice(1, 4)).toBe('PNG');
    expect(bytes.slice(-8, -4)).toBe('IEND');
  });
});
