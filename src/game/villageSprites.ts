// Original pixel art for the village's gnomes: one per job, told apart by hat
// colour and tool. Buildings are in isoSprites.ts.

import type { JobId } from './config';
import { overlay, pixelArt } from './pixelArt';
import type { PlantSpriteDef } from './plantSprites';

const GNOME = `
  ......h.........
  .....hh.........
  .....hhh........
  ....hhhh........
  ....hhhhh.......
  ...hhhhhhh......
  ...HHHHHHH......
  ...fefffef......
  ...fffpfff......
  ...wwwwwww......
  ..cwwwwwwwc.....
  ..ccwwwwwcc.....
  ..cccwwwccc.....
  ..fyyykyyyf.....
  ...ccccccc......
  ...bbb.bbb......`;

const gnome = (name: string, hat: string, brim: string, coat: string) =>
  pixelArt(
    name,
    {
      h: hat,
      H: brim,
      c: coat,
      f: '#f0c09a',
      p: '#e08f74',
      e: '#2b2320',
      w: '#f4f1ea',
      y: '#6b4528',
      k: '#e8c04a',
      b: '#4a2f1a',
    },
    GNOME
  );

/** Tool colours are digits, so they never clash with the gnome's own. */
const TOOL = {
  1: '#8a5d38',
  2: '#a9b4bd',
  3: '#74808a',
  4: '#3d9be0',
  5: '#d43d2f',
  6: '#ffc62e',
  7: '#e8940c',
  8: '#cc6b3d',
  9: '#5e3d22',
};

const JOB_LOOKS: Record<
  JobId,
  { hat: string; brim: string; coat: string; y: number; tool: string }
> = {
  // A basket of mushrooms.
  forager: {
    hat: '#d43d2f',
    brim: '#a02a20',
    coat: '#5b8a4a',
    y: 9,
    tool: `
    .111.
    1...1
    55155
    11111
    19191
    .111.`,
  },
  // A brimming pail.
  waterCarrier: {
    hat: '#3d7fd0',
    brim: '#285a9c',
    coat: '#8a6bb0',
    y: 9,
    tool: `
    .333.
    3...3
    24442
    22222
    22223
    .223.`,
  },
  // A pitchfork.
  composter: {
    hat: '#8a6235',
    brim: '#5f4020',
    coat: '#7a9a45',
    y: 2,
    tool: `
    2.2.2
    2.2.2
    22222
    ..1..
    ..1..
    ..1..
    ..1..
    ..1..
    ..1..
    ..1..
    ..1..
    ..1..
    ..1..`,
  },
  // A honey dipper.
  crystalMiner: {
    hat: '#f0b323',
    brim: '#b97e0e',
    coat: '#a5552c',
    y: 3,
    tool: `
    .666.
    77777
    .666.
    77777
    .666.
    .7.1.
    .7.1.
    ...1.
    .6.1.
    ...1.
    ...1.`,
  },
  // A trowel.
  gardener: {
    hat: '#4c9a4a',
    brim: '#326b31',
    coat: '#c98a3a',
    y: 6,
    tool: `
    ..2..
    .223.
    .223.
    .223.
    ..3..
    ..3..
    ..1..
    ..1..`,
  },
  // A round shield.
  guardian: {
    hat: '#6d7a88',
    brim: '#48535f',
    coat: '#a83a34',
    y: 7,
    tool: `
    .222.
    25552
    25652
    25652
    25552
    .252.
    ..2..`,
  },
  // A lump of amber.
  gemCutter: {
    hat: '#ec7d22',
    brim: '#ae5410',
    coat: '#5a6aa8',
    y: 8,
    tool: `
    ..7..
    .767.
    76677
    76777
    .777.
    ..7..`,
  },
  // A spade.
  soilMixer: {
    hat: '#6e4a2c',
    brim: '#4a2f1a',
    coat: '#4a8a86',
    y: 3,
    tool: `
    .111.
    ..1..
    ..1..
    ..1..
    ..1..
    ..1..
    ..1..
    ..1..
    22222
    22223
    22223
    .233.`,
  },
  // A fresh pot.
  potter: {
    hat: '#c96a3e',
    brim: '#944420',
    coat: '#d9c6a0',
    y: 8,
    tool: `
    .888.
    ..8..
    .888.
    88889
    88889
    .899.`,
  },
  // A mallet.
  builder: {
    hat: '#8a57c4',
    brim: '#603792',
    coat: '#c9a03a',
    y: 5,
    tool: `
    22223
    22223
    22223
    ..1..
    ..1..
    ..1..
    ..1..
    ..1..
    ..1..`,
  },
};

export const GNOME_SPRITES = Object.fromEntries(
  Object.entries(JOB_LOOKS).map(([job, { hat, brim, coat, y, tool }]) => [
    job,
    overlay(gnome(job, hat, brim, coat), pixelArt('tool', TOOL, tool), 11, y),
  ])
) as Record<JobId, PlantSpriteDef>;

export const IDLE_GNOME = gnome('Idle gnome', '#b8483c', '#8a2f26', '#6b8ab0');

export const SLEEPING_GNOME = pixelArt(
  'Sleeping gnome',
  {
    h: '#d43d2f',
    H: '#a02a20',
    f: '#f0c09a',
    p: '#e08f74',
    e: '#2b2320',
    w: '#f4f1ea',
    c: '#5b7ab8',
    C: '#48629a',
    b: '#4a2f1a',
    z: '#8d9aa6',
    g: '#62a645',
    d: '#3f7a32',
  },
  `
  ..........zzz...........
  ............z...........
  ...........z............
  ..........zzz...........
  ........................
  .........p..............
  ......hHfffww...........
  ....hhhHfefwwwccccc.....
  ..hhhhhHfffwwcccccccc...
  hhhhhhhHfefwwccccccccbb.
  ..hhhhhHfffwwCCCCCCCCbbb
  .g.g.ggdgg.ggdg.ggdg.gg.`
);
