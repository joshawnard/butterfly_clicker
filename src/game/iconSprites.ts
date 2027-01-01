// Pixel icons that stand in for emoji, which look different on every device.
// Keyed by the emoji they replace, so text can keep using the emoji.

import { pixelArt } from './pixelArt';
import type { PlantSpriteDef } from './plantSprites';

const GREEN = { d: '#3f7a32', g: '#62a645', l: '#9bd06c' };

export const ICON_SPRITES: Record<string, PlantSpriteDef> = {
  '🍯': pixelArt(
    'Nectar jar',
    { u: '#8a5a2b', o: '#e8940c', y: '#ffc62e', w: '#fff0b0', k: '#b86a08' },
    `
    ..uuuuuuuu..
    ..uuuuuuuu..
    ...ykkkko...
    ..yyyyyyoo..
    .yywyyyyooo.
    .yywyyyyooo.
    .yywyyyyooo.
    .yyyyyyyooo.
    .yyyyyyoooo.
    .ooyyyooooo.
    ..oooooooo..
    ...oooooo...`
  ),
  '🍂': pixelArt(
    'Fallen leaf',
    { o: '#d9792b', r: '#b4531c', y: '#f0a94a', u: '#7a4a22' },
    `
    ........oo..
    ......oooy..
    .oo..oooyo..
    .oyooooyoo..
    .ooyoooyo...
    ..ooyoyooo..
    .ooooyoooo..
    .rryyyooo...
    ..rrryrr....
    ...uu.......
    ..uu........
    .uu.........`
  ),
  '💧': pixelArt(
    'Water drop',
    { b: '#3d9be0', c: '#2470b5', w: '#cfeaff' },
    `
    .....bb.....
    .....bb.....
    ....bbbb....
    ....bbbb....
    ...bbbbbb...
    ..bbbbbbbb..
    ..bwbbbbbb..
    .bwwbbbbbcb.
    .bwbbbbbbcb.
    .bbbbbbbccb.
    ..bbbbcccb..
    ...bbbbbb...`
  ),
  '🍄': pixelArt(
    'Mushroom',
    { r: '#d43d2f', s: '#a02a20', w: '#fff6ea', c: '#e8d6b8', k: '#c4ab86' },
    `
    ....rrrr....
    ..rrrwwrrr..
    .rwrrwwrrrr.
    .rrrrrrrwwr.
    rrrwwrrrwwrr
    rrrwwrrrrrrr
    ssssssssssss
    ..kcccccck..
    ....cccc....
    ....ccck....
    ....ccck....
    ...ccccck...`
  ),
  '🌲': pixelArt(
    'Resin',
    { u: '#7a5230', t: '#5a3a20', o: '#e59a24', y: '#ffd36b', k: '#a9640f' },
    `
    .uuut..uut..
    .uutu..utu..
    .uuutuuuut..
    .utuuoouut..
    .uuukooktu..
    .utuoyooo...
    .uukoyoooo..
    .uukoyoooo..
    .utkooooooo.
    .uuukooooo..
    .utuuoooo...
    .uuuut......`
  ),
  '🪱': pixelArt(
    'Worm castings',
    { p: '#e08d8a', q: '#b9625f', m: '#7a5233', n: '#553722', h: '#f2b6b0' },
    `
    ......pp....
    .....phpp...
    .....pqqpp..
    ......q.hp..
    ........pp..
    ...pp..ppq..
    ..phpqppq...
    ..pq.qqq....
    ..mpmmmmm...
    .mmmnmmnmm..
    mnmmmmmmmnm.
    nnnnnnnnnnnn`
  ),
  '🟤': pixelArt(
    'Clay',
    { c: '#b0714a', d: '#87502f', l: '#d29a72' },
    `


    ............
    ....cccc....
    ..cclllccc..
    .cllccccccd.
    .clccccccdd.
    ccccccclccdd
    cclccccccddd
    cccccccccddd
    .ccccdddddd.
    ..dddddddd..`
  ),
  '🔶': pixelArt(
    'Amber',
    { o: '#f0901e', y: '#ffce5c', k: '#b35a0a', u: '#6b3608' },
    `
    .....oo.....
    ....yooo....
    ...yyyooo...
    ..yyyyoooo..
    .yyyoooooo..
    yyyooouoooo.
    yyoouuuoooo.
    .ooooouoooo.
    ..ooooooooo.
    ...oooooooo.
    ....oooooo..`
  ),
  '🟫': pixelArt(
    'Rich loam',
    { ...GREEN, m: '#7a4a2a', n: '#4d2c17', l: '#a06a40' },
    `
    ......l.....
    ...g.gl.....
    ...ggg......
    ....d.......
    .mmmdmmmmm..
    mlmmmmmlmmm.
    mmmnmmmmmmnm
    mnmmmlmmnmmm
    mmmmmmmmmmmn
    nmmnmmnmmmnn
    .nnnnnnnnnn.`
  ),
  '🏺': pixelArt(
    'Terra cotta pot',
    { r: '#cc6b3d', s: '#9c4722', l: '#eb9a6c' },
    `
    ...rrrrrr...
    ...ssssss...
    ....rrrs....
    .rr.rrrs.rr.
    .r.lrrrrs.r.
    .rllrrrrssr.
    ..lrrrrrrs..
    ..llllllll..
    ..lrrrrrrs..
    ...rrrrrs...
    ....rrss....
    ...ssssss...`
  ),
  '🦋': pixelArt(
    'Butterfly',
    { b: '#4f8df0', c: '#2a5bb8', k: '#26304a', w: '#cfe2ff' },
    `
    ...k....k...
    .bb.k..k.bb.
    bbbb.kk.bbbb
    bbwbbkkbbwbb
    bbbbbkkbbbbb
    .bbbbkkbbbb.
    ..bcbkkbcb..
    ..bbbkkbbb..
    .bbwbkkbwbb.
    .bbbb.k.bbb.
    ..bb.....b..`
  ),
  '🌼': pixelArt(
    'Flower',
    { y: '#ffd23a', o: '#e08a1a', w: '#ffc21a', ...GREEN },
    `
    ....yyy.....
    .yy.yyy.yy..
    .yyyywyyyy..
    ..yyoooyy...
    yyywoooywyy.
    yyyyoooyyyy.
    ..yywyyyy...
    .yyyyyyyyy..
    .yy.yyy.yy..
    .....d......
    ..gg.d.gg...
    ...ggdgg....`
  ),
  // A wood nymph: leaf wings, autumn hair with a flower crown, a mossy dress
  // with a bark belt.
  '🧚': pixelArt(
    'Fairy',
    {
      h: '#9c4524',
      c: '#f28ab4',
      y: '#fbe08a',
      f: '#f8d0ac',
      b: '#8a5a34',
      d: '#3f7a44',
      l: '#8cc63e',
      v: '#cdea7c',
      s: '#fff2a0',
    },
    `
    ....cyyc..s.
    ...chhhhcsss
    ...hhffhh.s.
    l..hffffh..l
    vl.h.ffhh.lv
    vvl.fddfhlvv
    lvvlddddlvvl
    .lvfddddfvl.
    ..lfbbbbfl..
    .lvddddddvl.
    .l.dddddd.l.
    ...d.dd.d...
    ....f..f....`
  ),
  '📜': pixelArt(
    'Scroll',
    { c: '#f2dfb0', d: '#c9a765', k: '#7a5a2c' },
    `
    .cccccccccc.
    cccccccccccc
    .cccccccccc.
    .cckkkkkccc.
    .cccccccccc.
    .cckkkkkkcc.
    .cccccccccc.
    .cckkkkcccc.
    .cccccccccc.
    cccccccccccc
    .cccccccccc.`
  ),
  '🔥': pixelArt(
    'Flame',
    { r: '#e2401f', o: '#ff8a1f', y: '#ffd84a' },
    `
    .....r......
    .....rr.....
    ..r..rrr....
    ..rr.rrr.r..
    ..rrrorrrr..
    .rrroorrrrr.
    .rroooorrrr.
    .rrooyoorrr.
    .rooyyyoorr.
    .rooyyyyorr.
    ..royyyyor..
    ...rryyrr...`
  ),
  '🐛': pixelArt(
    'Aphid',
    { g: '#8ccf4d', d: '#5a9a2c', k: '#2c4a16' },
    `

    ..k.....k...
    ...k...k....
    ...ggggg....
    ..gkgggkg...
    .ggggggggg..
    kggdgggdggk.
    .gggggggggg.
    kggdgggdggk.
    .ggggggggg..
    k.ggggggg.k.`
  ),
  '🐝': pixelArt(
    'Wasp',
    { y: '#ffcf2e', k: '#2a2118', w: '#d8ecf5', r: '#c04a1a' },
    `
    ...ww.ww....
    ..wwwwww....
    ..wwwwww....
    ...wwww.....
    .kyykyykkk..
    kkyykyykyykk
    kkyykyykyyyk
    .kyykyykkk..
    ...k.k.k....
    ..k..k..k...`
  ),
  '🐦': pixelArt(
    'Bird',
    { b: '#5e8fd8', c: '#3a62a5', w: '#f4e8dc', o: '#f09a3a', k: '#1f2a3a' },
    `

    ......bbbb..
    .....bbkbboo
    .....bbbbbo.
    c...bbooob..
    ccbbbboowo..
    .cccbbooww..
    ..cccbbwww..
    ....bbwww...
    .....k.k....
    .....k.k....`
  ),
  '🌧️': pixelArt(
    'Rain cloud',
    { w: '#dfe7ef', c: '#a9b9c9', b: '#3d9be0' },
    `
    ....www.....
    ...wwwww....
    .wwwwwwwww..
    wwwwwwwwwww.
    wwwwwwwwwwww
    cccccccccccc
    .cccccccccc.
    ..b..b..b...
    .b..b..b..b.
    ...b..b..b..
    ..b..b..b...`
  ),
  '🏆': pixelArt(
    'Trophy',
    { y: '#ffcb2e', o: '#d9930f', w: '#fff0b0', u: '#7a5230' },
    `
    ..yyyyyyyy..
    yyywyyyyoyyy
    y.ywyyyyoy.y
    y.ywyyyyoy.y
    yyywyyyyoyyy
    ..yyyyyyoy..
    ...yyyyoy...
    ....yyoo....
    .....yo.....
    .....yo.....
    ...uuuuuu...
    ..uuuuuuuu..`
  ),
  '🧭': pixelArt(
    'Compass',
    {
      y: '#f0b93a',
      o: '#c07f1c',
      w: '#fdf3d8',
      c: '#e3d0a4',
      r: '#d8452e',
      b: '#46689a',
    },
    `
    .....yo.....
    ...yyyyoo...
    ..ywwwwcco..
    .ywwwwwrcco.
    .ywwwwrrcco.
    yywwwrrwccoo
    yywwwbbcccoo
    .ywwbbwccco.
    .ywwbwwccco.
    ..ywwwccco..
    ...yyyooo...
    .....oo.....`
  ),
  '🌱': pixelArt(
    'Sprout',
    { ...GREEN, m: '#8a5d38', n: '#5e3d22' },
    `

    .gg.....gg..
    glgg...gglg.
    glllg.gllgg.
    .gglgdglgg..
    ...ggdgg....
    .....d......
    .....d......
    .....d......
    ..mmmmmmm...
    .nmmmmmmmn..`
  ),
  '🏡': pixelArt(
    'Cottage',
    { r: '#c8452f', s: '#8f2c1e', w: '#f3e3c2', u: '#7a4a28', b: '#8ccbe8' },
    `
    .....rr..ss.
    ....rrrr.ss.
    ...rrrrrrss.
    ..rrrrrrrrr.
    .rrrrrrrrrrr
    ssssssssssss
    .wwwwwwwwww.
    .wbbwwuuuww.
    .wbbwwuuuww.
    .wwwwwuuuww.
    .wwwwwuuuww.`
  ),
  '✨': pixelArt(
    'Sparkles',
    { y: '#ffc933', w: '#fff3b8' },
    `
    ....y.......
    ....y.......
    ...ywy......
    .yywwwyy....
    ...ywy....y.
    ....y....ywy
    ....y.....y.
    ........y...
    .......ywy..
    .y....ywwwy.
    ywy....ywy..
    .y......y...`
  ),
  '⚙️': pixelArt(
    'Gear',
    { s: '#8d9aa6', d: '#5f6b77' },
    `
    ....ssss....
    .ss.ssss.ss.
    .ssssssssss.
    ..ssssssss..
    sssss..sssss
    ssss....ssss
    ssss....ssss
    sssss..sssss
    ..ssssssss..
    .ssssssssss.
    .ss.ssss.ss.
    ....ssss....`
  ),
  '🔒': pixelArt(
    'Padlock',
    { s: '#9aa5ae', y: '#c9a53a', k: '#6e5a1e' },
    `
    ....ssss....
    ...ss..ss...
    ...s....s...
    ...s....s...
    ..yyyyyyyy..
    ..yyyyyyyy..
    ..yyykkyyy..
    ..yyykkyyy..
    ..yyyykyyy..
    ..yyyyyyyy..`
  ),
  '🌸': pixelArt(
    'Blossom',
    { p: '#f7a8cc', q: '#e07aa8', y: '#ffd23a', e: '#b8436f' },
    `
    ....pppp....
    ...pppppp...
    ...pppppp...
    .ppqppppqpp.
    pppppeeppppp
    ppppeyyepppp
    ppppeyyepppp
    .ppqpeepqpp.
    ..pppqqppp..
    .ppppqqpppp.
    .pppp..pppp.
    ..pp....pp..`
  ),
  '🎉': pixelArt(
    'Party popper',
    {
      y: '#ffc933',
      o: '#e08a1a',
      r: '#e8455a',
      b: '#4f8df0',
      g: '#62b045',
    },
    `
    .r...b....g.
    ...g...r....
    .b...r...b..
    ....r..b....
    ..oo..b...r.
    ..yyoo...g..
    .yyoyyo.....
    .yoyyooo.b..
    .yyyooyo....
    yyooyyo...r.
    yoyyoo......
    yyoo........`
  ),
  '🛕': pixelArt(
    'Shrine',
    { r: '#c8553a', s: '#8f3522', w: '#f3e3c2', u: '#7a4a28', y: '#ffc933' },
    `
    .....yy.....
    .....ss.....
    ....rrrr....
    ...ssssss...
    ....wwww....
    ..rrrrrrrr..
    .ssssssssss.
    ..wwwuuwww..
    ..wwuuuuww..
    ..wwuuuuww..
    .uuuuuuuuuu.
    uuuuuuuuuuuu`
  ),
  '🏗️': pixelArt(
    'Scaffold',
    { y: '#e8a72e', k: '#9a6a14', s: '#8d9aa6' },
    `
    kyyyyyyyyyy.
    ..ky....s...
    ..yk....s...
    ..ky....s...
    ..yk...sss..
    ..ky...sss..
    ..yk........
    ..ky........
    ..yk........
    ..ky........
    .yyyy.......
    kkkkkk......`
  ),
  '🛡️': pixelArt(
    'Shield',
    { s: '#a9b4bd', d: '#74808a', r: '#c8453a', y: '#ffc933' },
    `
    ssssssssssss
    srrrrsdrrrrd
    srrrrsdrrrrd
    srrrryyrrrrd
    ssssyyyysssd
    ddddyyyydddd
    srrrryyrrrrd
    .srrrsdrrrd.
    .srrrsdrrrd.
    ..srrsdrrd..
    ...srsdrd...
    ....sddd....`
  ),
  '🧤': pixelArt(
    'Garden gloves',
    { g: '#5fa04e', d: '#3f7a32', w: '#f3e3c2' },
    `
    ...g.g.g....
    ..gg.g.gg...
    ..gg.g.ggg..
    ..ggggggg...
    g.ggggggg...
    gggggggggd..
    .gggggggdd..
    ..ggggggd...
    ...gggggd...
    ...wwwwww...
    ...dddddd...
    ...wwwwww...`
  ),
};

/** Splits text into plain runs and the emoji that have an icon. */
export const splitIcons = (text: string): string[] =>
  text.split(ICON_PATTERN).filter(Boolean);

const ICON_PATTERN = new RegExp(`(${Object.keys(ICON_SPRITES).join('|')})`);
