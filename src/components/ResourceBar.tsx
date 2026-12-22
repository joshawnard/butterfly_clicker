import React, { useEffect, useRef, useState } from 'react';

import { useGame } from '../useGame';
import { BASE_RESOURCE_IDS, BaseResourceId, RESOURCES } from '../game/config';
import {
  clickPower,
  discoveredMaterials,
  gatherPower,
  resourceCap,
  resourceRates,
  storageOutlook,
} from '../game/selectors';
import Icon from './Icon';
import ProgressBar from './ProgressBar';
import RateChip, { SOON_SEC } from './RateChip';
import TickingNumber from './TickingNumber';

const TONES: Record<BaseResourceId, string> = {
  crystalis: 'var(--crystalis)',
  fertilizer: 'var(--fertilizer)',
  water: 'var(--water)',
  mushrooms: 'var(--mushrooms)',
};

/** What clicking each card's button does. */
const VERBS: Record<BaseResourceId, string> = {
  crystalis: 'Gather',
  fertilizer: 'Compost',
  water: 'Fetch',
  mushrooms: 'Forage',
};

let popSeq = 0;

interface Pop {
  key: number;
  text: string;
}

const ResourceCard = ({ id }: { id: BaseResourceId }) => {
  const { state, dispatch, fmt, fmtLong } = useGame();
  const [pops, setPops] = useState<Pop[]>([]);
  const addPop = (pop: Omit<Pop, 'key'>) =>
    setPops((p) => [...p.slice(-4), { ...pop, key: ++popSeq }]);
  const { label, icon } = RESOURCES[id];
  const amount = state.resources[id];
  const cap = resourceCap(state, id);
  const rate = resourceRates(state)[id];
  const full = amount >= cap;
  const outlook = storageOutlook(state, id);
  const drainingSoon =
    outlook.kind === 'draining' && outlook.seconds < SOON_SEC;
  const perClick = gatherPower(state, id);

  const mine = () => {
    dispatch({ type: 'MINE', resource: id });
    addPop({ text: `+${fmt(perClick)}` });
  };

  // A lucky click turned up a raw good: show it rising from this button
  // until its animation ends.
  const find = state.lastFind;
  const [shownFind, setShownFind] = useState(find?.seq);
  const showFind = find && find.from === id && find.seq !== shownFind;

  return (
    <div
      className="resource-card"
      data-testid={`resource-${id}`}
      style={{ '--tone': TONES[id] } as React.CSSProperties}
    >
      <div className="resource-top">
        <span className="resource-icon" aria-hidden>
          <Icon char={icon} />
        </span>
        <span className="resource-name">{label}</span>
        {id !== 'crystalis' && (
          <span className="resource-amount" data-testid={`amount-${id}`}>
            <TickingNumber value={amount} rate={rate} cap={cap} format={fmt} />
          </span>
        )}
      </div>
      {id === 'crystalis' && (
        <div
          className="resource-amount resource-amount-long"
          data-testid={`amount-${id}`}
        >
          <TickingNumber value={amount} rate={rate} format={fmtLong} />
        </div>
      )}
      {Number.isFinite(cap) && (
        <ProgressBar
          value={amount}
          max={cap}
          tone={drainingSoon ? 'var(--warn)' : TONES[id]}
          label={`${label} storage`}
        />
      )}
      <div className="resource-meta">
        <span className={full ? 'cap full' : 'cap'}>
          {Number.isFinite(cap) ? `/ ${fmt(cap)}` : 'no limit'}
          {full && ' full'}
        </span>
        <RateChip id={id} brief />
      </div>
      <button
        aria-label={`${VERBS[id]} ${label}`}
        className="mine-btn"
        onClick={mine}
        type="button"
      >
        {VERBS[id]} <span className="mine-gain">+{fmt(perClick)}</span>
        {showFind && (
          <span
            key={`find-${find.seq}`}
            className="pop pop-find"
            data-testid={`find-${id}`}
            aria-hidden
            onAnimationEnd={() => setShownFind(find.seq)}
          >
            +{fmt(find.amount)} <Icon char={RESOURCES[find.resource].icon} />
          </span>
        )}
        {pops.map(({ key, text }) => (
          <span
            key={key}
            className="pop"
            aria-hidden
            onAnimationEnd={() =>
              setPops((p) => p.filter((pop) => pop.key !== key))
            }
          >
            {text}
          </span>
        ))}
      </button>
    </div>
  );
};

const DevTools = () => {
  const { dispatch } = useGame();
  // Off: Skip is time away (no random events, a summary). On: played live.
  const [withEvents, setWithEvents] = useState(false);
  const skip = (seconds: number) =>
    dispatch(
      withEvents ? { type: 'TICK', dt: seconds } : { type: 'SKIP', seconds }
    );
  return (
    <details className="dev-tools">
      <summary>Dev tools</summary>
      {BASE_RESOURCE_IDS.map((id) => (
        <button
          key={id}
          className="btn-ghost"
          onClick={() =>
            dispatch({ type: 'CHEAT', resource: id, amount: 10_000 })
          }
          type="button"
        >
          Get {RESOURCES[id].label}!
        </button>
      ))}
      <button className="btn-ghost" onClick={() => skip(600)} type="button">
        Skip 10 minutes
      </button>
      <button className="btn-ghost" onClick={() => skip(3600)} type="button">
        Skip 1 hour
      </button>
      <label className="dev-toggle">
        <input
          checked={withEvents}
          onChange={(e) => setWithEvents(e.target.checked)}
          type="checkbox"
        />{' '}
        Random events while skipping
      </label>
      <button
        className="btn-ghost"
        onClick={() => {
          for (const resource of ['prisms', 'richLoam', 'clayPots'] as const) {
            dispatch({ type: 'CHEAT', resource, amount: 500 });
          }
        }}
        type="button"
      >
        Get materials!
      </button>
    </details>
  );
};

/** One small icon button in the dock: gathers like the card's button. */
const DockButton = ({ id }: { id: BaseResourceId }) => {
  const { state, dispatch, fmt } = useGame();
  const [pops, setPops] = useState<Pop[]>([]);
  const perClick = gatherPower(state, id);
  const { label, icon } = RESOURCES[id];
  return (
    <button
      aria-label={`${VERBS[id]} ${label}`}
      className="dock-btn"
      data-testid={`dock-${id}`}
      onClick={() => {
        dispatch({ type: 'MINE', resource: id });
        setPops((p) => [
          ...p.slice(-3),
          { key: ++popSeq, text: `+${fmt(perClick)}` },
        ]);
      }}
      style={{ '--tone': TONES[id] } as React.CSSProperties}
      type="button"
    >
      <span aria-hidden>
        <Icon char={icon} />
      </span>
      <span className="dock-amount" data-testid={`dock-amount-${id}`}>
        {fmt(state.resources[id])}
      </span>
      {pops.map(({ key, text }) => (
        <span
          key={key}
          className="pop dock-pop"
          aria-hidden
          onAnimationEnd={() =>
            setPops((p) => p.filter((pop) => pop.key !== key))
          }
        >
          {text}
        </span>
      ))}
    </button>
  );
};

/**
 * On phones the Gather card scrolls away with the page. Once it's out of
 * view, a slim dock pinned to the bottom keeps every gather button in reach.
 */
const GatherDock = ({ shown }: { shown: boolean }) => {
  const { state, fmt } = useGame();
  if (!shown) return null;
  // Materials you've found, so upgrade costs can be checked at a glance.
  const materials = discoveredMaterials(state);
  return (
    <div className="gather-dock" data-testid="gather-dock">
      {materials.length > 0 && (
        <div className="dock-materials" data-testid="dock-materials">
          {materials.map((id) => (
            <span
              key={id}
              className="dock-chip"
              title={RESOURCES[id].label}
              data-testid={`dock-material-${id}`}
            >
              <Icon char={RESOURCES[id].icon} /> {fmt(state.resources[id])}
            </span>
          ))}
        </div>
      )}
      <nav className="dock-buttons" aria-label="Gather">
        {BASE_RESOURCE_IDS.map((id) => (
          <DockButton key={id} id={id} />
        ))}
      </nav>
    </div>
  );
};

/** True once the element has scrolled up out of view. */
const useScrolledAway = () => {
  const ref = useRef<HTMLDivElement>(null);
  const [away, setAway] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(([entry]) =>
      setAway(!entry.isIntersecting && entry.boundingClientRect.top < 0)
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  return { ref, away };
};

const ResourceBar = () => {
  const { state, fmt } = useGame();
  const { ref, away } = useScrolledAway();
  return (
    <section className="card gather" data-testid="resource-bar">
      <h2 className="card-title">Gather</h2>
      <GatherDock shown={away} />
      <div className="resource-list" ref={ref}>
        {BASE_RESOURCE_IDS.map((id) => (
          <ResourceCard key={id} id={id} />
        ))}
      </div>
      <p className="hint click-hint">
        Each click gathers {fmt(clickPower(state))} {RESOURCES.crystalis.label}
      </p>
      {import.meta.env.DEV && <DevTools />}
    </section>
  );
};

export default ResourceBar;
