import React, { useState } from 'react';

import { useGame } from '../useGame';
import { BANDS } from '../game/config';
import { releasableGroups } from '../game/selectors';
import Icon, { IconText } from './Icon';

let popSeq = 0;

interface Props {
  /** Just this tier's plots, on its sign: only there when it has some ready. */
  band?: (typeof BANDS)[number];
}

/** Releases every full group at once. */
const ReleaseAllButton = ({ band }: Props) => {
  const { state, dispatch, fmt } = useGame();
  const [pops, setPops] = useState<{ key: number; text: string }[]>([]);
  const groups = releasableGroups(state, band?.id);

  const releaseAll = () => {
    dispatch({ type: 'RELEASE_ALL', band: band?.id });
    setPops((p) => [
      ...p.slice(-2),
      { key: ++popSeq, text: `+${fmt(groups)} 🦋` },
    ]);
  };

  const count = `${fmt(groups)} ${groups === 1 ? 'group' : 'groups'}`;

  return (
    <span className="release-all-wrap">
      {band ? (
        groups > 0 && (
          <button
            aria-label={`Release all in ${band.label} (${count})`}
            className="btn-primary band-release"
            data-testid={`release-all-${band.id}`}
            onClick={releaseAll}
            title={`${count} ready`}
            type="button"
          >
            Release all
          </button>
        )
      ) : (
        <button
          className="btn-primary release-btn"
          data-testid="release-all"
          disabled={groups === 0}
          onClick={releaseAll}
          type="button"
        >
          <Icon char="🦋" /> Release all
          {groups > 0 && ` (${count})`}
        </button>
      )}
      {pops.map(({ key, text }) => (
        <span
          key={key}
          className="pop release-all-pop"
          aria-hidden
          onAnimationEnd={() =>
            setPops((p) => p.filter((pop) => pop.key !== key))
          }
        >
          <IconText text={text} />
        </span>
      ))}
    </span>
  );
};

export default ReleaseAllButton;
