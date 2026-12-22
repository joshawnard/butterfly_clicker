// Original pixel-art flowers, one per nectar blend: prairie garden plants of
// the eastern US, each drawn from the real plant's shape and colours.
//
// 16 rows of 16 characters in plantSprites.ts's palette format. They have no
// soil, so they can stand on a tile or in a row.

import type { BlendFlower } from './config';
import { LEAF, PlantSpriteDef } from './plantSprites';

const flower = (
  name: BlendFlower,
  palette: Record<string, string>,
  rows: string[]
): PlantSpriteDef => ({ name, palette: { ...LEAF, ...palette }, rows });

export const FLOWER_SPRITES: Record<BlendFlower, PlantSpriteDef> = {
  // Golden rays around a dark brown cone.
  'Black-Eyed Susan': flower(
    'Black-Eyed Susan',
    { y: '#f5b921', o: '#d98a12', b: '#3b2314', c: '#6e4526' },
    [
      '.....y.y........',
      '...y.yyy.y......',
      '...yyybbyyy.....',
      '..yyybccbyyy....',
      '...oybbbbyo.....',
      '..yyyobboyyy....',
      '...y.yyy.y.y.yy.',
      '......d...yyybyy',
      '......d...yybbby',
      '...g..d....yyoyy',
      '..glg.d.....yd..',
      '...glgd....gd...',
      '....gdd..glgd...',
      '......dddgdd....',
      '......d.gd......',
      '......ddd.......',
    ]
  ),

  // A yellow bloom beside a seed head, over toothed leaves.
  Dandelion: flower(
    'Dandelion',
    { y: '#ffd83a', o: '#e8a81c', w: '#ffffff', v: '#c9d3dc', s: '#9a8a6a' },
    [
      '............w...',
      '..yyyy...w.w.w.w',
      '.yyoyyy..wwvww..',
      'yyoyyoyy.wvwvwvw',
      'yoyyoyyo..wvsvw.',
      '.yyoyyy..w.wvw.w',
      '..ooooo....wsw..',
      '...gg.......s...',
      '....s......s....',
      '....s......s....',
      '.g..s.....s...g.',
      '.gg.s.g..gs..gg.',
      '..dgg.gd.dg.gdd.',
      '...ddgsdgsdgdd..',
      '.ggdddddddddggg.',
      '....dd..dd..d...',
    ]
  ),

  // Drooping pink rays under a spiky orange cone.
  'Purple Coneflower': flower(
    'Purple Coneflower',
    { p: '#dc74b8', q: '#a8468a', o: '#d0682c', r: '#8a3a18', h: '#f0a850' },
    [
      '......hohh......',
      '.....ohohoh.....',
      '.....rororo.....',
      '..pppprrrrppp...',
      '.pppqpppqpppqp..',
      '.pp.pqp.pqp.pp..',
      '.q..pp..pp...q..',
      '....q...p.......',
      '.......dq.......',
      '.......d........',
      '..gg...d........',
      '..glg..d..gg....',
      '...dgg.d.glg....',
      '.....dgdgdd.....',
      '.......dd.......',
      '.......d........',
    ]
  ),

  // A shaggy lavender tuft on a leafy collar.
  'Wild Bergamot': flower('Wild Bergamot', { v: '#c79be6', w: '#9a68c6' }, [
    '...v..v..v..v...',
    '....v.vvv.v.....',
    '..v.vvvwvvv.v...',
    '...vvwvvvwvv....',
    '.v.vvvwvwvvv.v..',
    '..vvwvvwvvwvv...',
    '....wwlllww.....',
    '..ll.lgggl.ll...',
    '...dl..d..ld....',
    '.......d........',
    '...gg..d..gg....',
    '..glgg.d.gglg...',
    '....ddgdgdd.....',
    '.......d........',
    '.......d........',
    '.......d........',
  ]),

  // Bright yellow, notched rays on thin stems.
  'Lanceleaf Coreopsis': flower(
    'Lanceleaf Coreopsis',
    { y: '#ffd23a', o: '#eda41e', a: '#c07a14' },
    [
      '....y.y.........',
      '..yyyyyyy.......',
      '...yyooyy..y.y..',
      '..yyoaaoyyyyyyy.',
      '...yyooyy.yyoyy.',
      '..yyyyyyyyyoaoyy',
      '....y.y...yyoyy.',
      '.....d...yyyyyyy',
      '.y.y.d.....yd...',
      'yyoyyd.....d....',
      '.yayd.d...d.....',
      'yyoyyd.d..d.....',
      '.y.y..dd.d..l...',
      '..d.l..ddd.gl...',
      '...dgl.dd.gg....',
      '....ggdddgg.....',
    ]
  ),

  // Many fine purple rays around gold centres.
  'New England Aster': flower(
    'New England Aster',
    { p: '#9a5cd2', q: '#6a35a0', y: '#ffd84a', o: '#e0a020' },
    [
      '...p.p.p........',
      '....ppp...p.p.p.',
      '.ppqyyqpp..ppp..',
      '..pyyoyp.ppqyqpp',
      '.ppqyyqpp.pyoyp.',
      '....ppp..ppqyqpp',
      '...p.p.p...ppp..',
      '.....d....p.p.p.',
      '..p.p.d....d....',
      '...p..d...d.....',
      '.ppyppd..dl.....',
      '...p..gd.dgl....',
      '..p.p.lgdd......',
      '...dd..dg.......',
      '.....dddlg......',
      '.......d........',
    ]
  ),

  // A dense golden plume on an upright stem.
  'Showy Goldenrod': flower('Showy Goldenrod', { y: '#f7c92e', o: '#d99a14' }, [
    '.......y........',
    '......yoy.......',
    '......yyo.......',
    '.....yoyyy......',
    '.....yyoyo......',
    '....yoyyoyy.....',
    '....oyyoyyo.....',
    '...yyoyyoyyy....',
    '....oyyoyyo.....',
    '...yyoydyoyy....',
    '.....oyyo..gg...',
    '.gg....d..glg...',
    '.glg...d.gg.....',
    '...ggd.ddd......',
    '.....ddd........',
    '.......d........',
  ]),

  // Fuzzy purple spikes over grassy leaves.
  'Blazing Star': flower('Blazing Star', { p: '#c56ade', q: '#8c3aa8' }, [
    '.....p..........',
    '....pqp.........',
    '....qpp....p....',
    '...ppqpp..pqp...',
    '....pqp...qpq...',
    '...pqppq.ppqpp..',
    '....ppqp..qpq...',
    '...qppqp.ppqpp..',
    '....pqp...pqp...',
    '...ppqpp.qppqp..',
    '....pgp...gpg...',
    '..l..d..l..d..l.',
    '...l.d.l.l.d.l..',
    '.l..ldl...ldl...',
    '..l..dl.l.ddl...',
    '...ldd..lldl....',
  ]),

  // One broad yellow bloom with an orange eye.
  'Oxeye Sunflower': flower(
    'Oxeye Sunflower',
    { y: '#ffd23a', o: '#e0a01c', c: '#b5701a', h: '#e8902a' },
    [
      '.......yy.......',
      '....y..yy..y....',
      '....yy.yy.yy....',
      '..yy.yyyyyy.yy..',
      '...yyyohhoyyy...',
      '..yyyohchhoyyy..',
      '.yyyyhhhchhyyyy.',
      '...yyochhhoyy...',
      '..yyyyohhoyyyy..',
      '..y.yyyyyyyy.y..',
      '....yy.yy.yy....',
      '....y..dy..y....',
      '..ggg..d..ggg...',
      '.gllggdddggllg..',
      '...ddd.d.ddd....',
      '.......d........',
    ]
  ),

  // A dusty pink dome over whorled leaves.
  'Joe-Pye Weed': flower(
    'Joe-Pye Weed',
    { p: '#dfa3b8', q: '#b56f8c', s: '#7a4a5e' },
    [
      '.....pp.pp......',
      '...pqppqppqp....',
      '..pppqpppqppp...',
      '.pqppppqpppqpp..',
      '.ppqppqppqpppq..',
      '..qppqpppqpqp...',
      '...s.qpsqp.s....',
      '....s..s..s.....',
      '.....s.s.s......',
      '.gg....s....gg..',
      '..ggll.s.llgg...',
      '....gglsllg.....',
      '.......s........',
      '..ggll.s.llgg...',
      '.gd..ggsgg..dg..',
      '.......s........',
    ]
  ),

  // Deep violet tufts in a branching cluster.
  Ironweed: flower('Ironweed', { v: '#9a35c2', w: '#5e1f80', b: '#c878e6' }, [
    '..b.b......b.b..',
    '.bvbvb.bb.bvbvb.',
    '..vwv.bvvb.vwv..',
    '..vwv.vwwv.vwv..',
    '...g..vwwv..g...',
    '.b.b.b.gg.b.b.b.',
    'bvvb.d.dd.d.bvvb',
    '.wwv..dddd..vww.',
    '..g.d..dd..d.g..',
    '...dd..dd.dd....',
    '.....dddddd.....',
    '.g.....dd.....g.',
    '.lgg...dd...ggl.',
    '..lggggddggggl..',
    '.......dd.......',
    '.......dd.......',
  ]),

  // White bells in tiers, with purple throats.
  'Foxglove Beardtongue': flower(
    'Foxglove Beardtongue',
    { w: '#ffffff', x: '#c3b5d2', p: '#a884bd' },
    [
      '......wxw.......',
      '.......d........',
      '....wwxdxww.....',
      '...wpwxdxwpw....',
      '....xx.d.xx.....',
      '.......d........',
      '..wwwx.d.xwww...',
      '.wppwxxdxxwppw..',
      '..wwx..d..xww...',
      '.......d........',
      '.wwwxx.d.xxwww..',
      'wpppwwxdxwwpppw.',
      '.wwwx..d..xwww..',
      '..gg...d...gg...',
      '.gllgggdgggllg..',
      '...ddd.d.ddd....',
    ]
  ),

  // Small white clusters among silvery leaves.
  'Mountain Mint': flower(
    'Mountain Mint',
    { w: '#ffffff', x: '#c9b8d6', p: '#a27fb8', s: '#b9d3b0' },
    [
      '....ww...ww.....',
      '.ww.wxwwwxw.ww..',
      '.wxwwwxwxwwwxw..',
      '..wwpwwwwpwww...',
      '...sswxwxwss....',
      '.ssss.sds.ssss..',
      '..sss..d..sss...',
      '.....d.d.d......',
      '.......d........',
      '..sl...d...ls...',
      '.sslll.d.lllss..',
      '...ggllglllgg...',
      '.......d........',
      '...ll..d..ll....',
      '..sslggdgglss...',
      '.......d........',
    ]
  ),

  // Loose clusters of five-petalled pink flowers.
  'Prairie Phlox': flower(
    'Prairie Phlox',
    { p: '#f59ac2', q: '#d45f95', e: '#8a2a55' },
    [
      '....pp..........',
      '...pppp...pp....',
      '.ppqeqpp.pppp...',
      '.pppeppppqeqpp..',
      '..ppppp.ppepppp.',
      '..pp.pp..ppppp..',
      '....pp...pp.pp..',
      '...pppp..pp.....',
      '.ppqeqpppppp....',
      '.pppeppqeqpp....',
      '..pp.ppppepp....',
      '.....d..pp......',
      '..l..d.d...l....',
      '...lgddd.gl.....',
      '.....gddg.......',
      '......dd........',
    ]
  ),

  // A candelabra of slim violet-blue spikes.
  'Blue Vervain': flower('Blue Vervain', { b: '#7a72e6', c: '#4a3fae' }, [
    '.......g........',
    '...g...b...g....',
    '...b..bcb..b....',
    '..bcb.cbc.bcb...',
    '..cbc.bcb.cbc.g.',
    'g.bcb.cbc.bcb.b.',
    'b.cbc.bcb.cbcbcb',
    'cb.d..cbc..d.bcb',
    'bcb.d..d..d..cb.',
    '.b..d..d..d.d...',
    '..d..d.d.d.d....',
    '...ddd.d.dd.....',
    '.....dddd.......',
    '.gll...d...llg..',
    '...gggddgggg....',
    '.......d........',
  ]),

  // Blue pea flowers above blue-green leaflets.
  'Blue False Indigo': flower(
    'Blue False Indigo',
    { b: '#5f76e0', c: '#3a4aa6', w: '#c8d2ff', s: '#8fbf9a' },
    [
      '.......b........',
      '......bbc.......',
      '......cdb.......',
      '.....bbdc.......',
      '....wbbdbb......',
      '.....ccdbbw.....',
      '....bbcdcc......',
      '...wbbbdbbb.....',
      '....cccdbbbw....',
      '.......dccc.....',
      '..gg...d...gg...',
      '.gssg..d..gssg..',
      '..gssggdggssg...',
      '...ggssdssgg....',
      '..gssg.d.gssg...',
      '..ggg..d..ggg...',
    ]
  ),

  // Scarlet, split-lipped flowers up a tall spike.
  'Cardinal Flower': flower('Cardinal Flower', { r: '#ea2430', s: '#a8121e' }, [
    '.......r........',
    '......rsr.......',
    '......sdr.......',
    '.....rrd.r......',
    '....r.sdrrr.....',
    '...rrrrds.r.....',
    '....r.sdrr......',
    '.....rrdrrr.....',
    '...r.rsds.r.....',
    '..rrrrrdrr......',
    '...r..sdrrr.....',
    '.....rrd.r......',
    '..r....d....r...',
    '..gg...d...gg...',
    '.gllgggdgggllg..',
    '...ddd.d.ddd....',
  ]),

  // A thick blue spike with white-striped lips.
  'Great Blue Lobelia': flower(
    'Great Blue Lobelia',
    { b: '#5488ea', c: '#2f55b0', w: '#dce8ff' },
    [
      '.......c........',
      '......bcb.......',
      '.....bbdbb......',
      '....wbbdbbw.....',
      '....bbcdcbb.....',
      '....bbbdbbb.....',
      '...wbbcdcbbw....',
      '....bbbdbbb.....',
      '....bbcdcbb.....',
      '...wbbbdbbbw....',
      '....bbcdcbb.....',
      '.....gbdbg......',
      '..gg...d...gg...',
      '.glggg.d.ggglg..',
      '...dddgdgddd....',
      '.......d........',
    ]
  ),

  // Swept-back yellow rays under a domed centre.
  Sneezeweed: flower(
    'Sneezeweed',
    { y: '#fbc02a', o: '#e08a1a', c: '#9a5a1a', h: '#d9a52e' },
    [
      '......hhh.......',
      '.....hchch......',
      '..yy.hhchh.yy...',
      '.yyyyyhhhyyyyy..',
      '.yoyyoyyyoyyoy..',
      '..y.yyoyoyy.y...',
      '....y.yyy.y.....',
      '...y...d...y....',
      '.....y.d.y......',
      '.......d...hh...',
      '.yhhy..d.yhchhy.',
      'yyyhyy.d.yyhhyy.',
      '.y.y.y.d.y.yd.y.',
      '..d..ggdg..d....',
      '...ddglddgdd....',
      '.......d........',
    ]
  ),

  // Slender white spires over whorled leaves.
  "Culver's Root": flower("Culver's Root", { w: '#ffffff', x: '#bcc3d6' }, [
    '.......w........',
    '.......wx.......',
    '...w..xww..w....',
    '...wx.wwx..wx...',
    '..xww.xww.xww...',
    '..wwx.wwx.wwx.w.',
    'w.xww.xww.xwwxw.',
    'wxwwx.wwx.wwxww.',
    'xw.d..xww..d.xw.',
    '.d..d..d..d.d...',
    '..dd.d.d.d.d....',
    '....dddddd......',
    '.......d........',
    '..ggg..d..ggg...',
    'ggllgggdgggllgg.',
    '.......d........',
  ]),

  // Fuzzy white clusters; the stem grows right through the leaves.
  Boneset: flower('Boneset', { w: '#ffffff', x: '#c4c9bd' }, [
    '..w.ww....ww.w..',
    '.wwxwww..wwxwww.',
    '.xwwxwwwwwxwwwx.',
    '..xwwxwxwwxwwx..',
    '...d.xwwwwx.d...',
    '....d..xx..d....',
    '.....d.dd.d.....',
    '......dddd......',
    '.......dd.......',
    'lg.....dd.....gl',
    '.glggg.dd.ggglg.',
    '..ggllllllllgg..',
    '....dddddddd....',
    '.......dd.......',
    '.......dd.......',
    '.......dd.......',
  ]),

  // Pink tubes in tidy columns up the stem.
  'Obedient Plant': flower(
    'Obedient Plant',
    { p: '#f3a6d0', q: '#cf6aa4', w: '#ffe3f2' },
    [
      '.......g........',
      '......gpg.......',
      '......pdp.......',
      '.....ppdpp......',
      '....wpqdqpw.....',
      '.....ppdpp......',
      '....ppqdqpp.....',
      '...wppqdqppw....',
      '....pp.d.pp.....',
      '....ppqdqpp.....',
      '...wppqdqppw....',
      '.....g.d.g......',
      '...l...d...l....',
      '..gl.g.d.g.lg...',
      '...glggdgglg....',
      '.....dddd.......',
    ]
  ),

  // Greenish-white globes over sword-shaped leaves.
  'Rattlesnake Master': flower(
    'Rattlesnake Master',
    { w: '#eef2e0', s: '#a9b993' },
    [
      '.......ww.......',
      '..ww..wsww......',
      '.wsww.wwsw..ww..',
      '.wwsw.swws.wsww.',
      '.swws..ww..wwsw.',
      '..ww...d...swws.',
      '...d...d....ww..',
      '....d..d...d....',
      '.....d.d.dd.....',
      '......ddd.......',
      '.......d........',
      'l..l...d...l..l.',
      '.l..l..d..l..l..',
      '..ll.l.d.l.ll...',
      '...gglgdglgg....',
      '.....gddddg.....',
    ]
  ),

  // Yellow blooms over joined leaves that hold rainwater.
  'Cup Plant': flower(
    'Cup Plant',
    { y: '#ffd23a', o: '#e0a01c', c: '#9a6a1a', b: '#7cc4ee' },
    [
      '......y.y.......',
      '....y.yyy.y.....',
      '.....yyoyy......',
      '....yyocoyyy....',
      '.....yyoyy...y.y',
      '....y.yyy.y.yyoy',
      '......y.y...yoco',
      '.......d....yyoy',
      '.......d.....dy.',
      '.......d...dd...',
      '.......ddd......',
      'll.....d......ll',
      'gllbbbbdbbbbbllg',
      '.ggllbbdbbbllgg.',
      '...gggddgggg....',
      '.......d........',
    ]
  ),
};
