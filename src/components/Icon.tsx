import React from 'react';

import { ICON_SPRITES, splitIcons } from '../game/iconSprites';
import { spriteUrl } from '../game/pixelArt';

/**
 * A pixel icon in place of an emoji. The emoji stays as hidden text, so
 * screen readers and copied text get the same words as before. Emoji without
 * an icon show as themselves.
 */
const Icon = ({ char }: { char: string }) => {
  const def = ICON_SPRITES[char];
  if (!def) return <>{char}</>;
  return (
    <span className="icon">
      <img alt="" draggable={false} src={spriteUrl(def)} />
      <span className="sr-only">{char}</span>
    </span>
  );
};

/** Text with any emoji in it drawn as pixel icons. */
export const IconText = ({ text }: { text: string }) => (
  <>
    {splitIcons(text).map((part, i) =>
      part in ICON_SPRITES ? <Icon key={i} char={part} /> : part
    )}
  </>
);

export default Icon;
