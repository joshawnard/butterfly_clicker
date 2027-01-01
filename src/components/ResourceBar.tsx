import React, { useEffect, useRef, useState } from 'react';

import { useGame } from '../useGame';
import { useHeightVar } from '../useHeightVar';
import { BASE_RESOURCE_IDS, BaseResourceId, RESOURCES } from '../game/config';
import {
  formatDuration,
  formatFineRate,
  formatSmallRate,
} from '../game/format';
import {
  discoveredMaterials,
  gatherPower,
  nectarBoosts,
  resourceCap,
  resourceRates,
  storageOutlook,
  totalKaleidoscopes,
} from '../game/selectors';
import DevTools from './DevTools';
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

/** Everything with a store to fill. Nectar has no limit, and its own card. */
const STORED_IDS = BASE_RESOURCE_IDS.filter((id) => id !== 'crystalis');

let popSeq = 0;

interface Pop {
  key: number;
  text: string;
}

/** A card's button: gathers by hand, and shows what each click got. */
const GatherButton = ({ id }: { id: BaseResourceId }) => {
  const { state, dispatch, fmt } = useGame();
  const [pops, setPops] = useState<Pop[]>([]);
  const { label } = RESOURCES[id];
  const perClick = gatherPower(state, id);

  const mine = () => {
    dispatch({ type: 'MINE', resource: id });
    setPops((p) => [
      ...p.slice(-4),
      { key: ++popSeq, text: `+${fmt(perClick)}` },
    ]);
  };

  // A lucky click turned up a raw good: show it rising from this button
  // until its animation ends.
  const find = state.lastFind;
  const [shownFind, setShownFind] = useState(find?.seq);
  const showFind = find && find.from === id && find.seq !== shownFind;

  return (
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
  );
};

/** 7, 1.5 or 1.02: as many decimals as it takes to mean something. */
const formatFactor = (factor: number) =>
  `×${Number(factor.toFixed(factor < 1.1 ? 2 : 1)).toLocaleString('en-US')}`;

/** What's boosting Nectar right now, by how much, and how long is left. */
const Boosts = () => {
  const { state } = useGame();
  const { boosts, total } = nectarBoosts(state);
  if (boosts.length === 0) return null;
  const list = boosts
    .map(
      (b) =>
        `${b.label} ${formatFactor(b.factor)}, ${formatDuration(b.remaining)} left`
    )
    .join('. ');
  const next = boosts.reduce((a, b) => (b.remaining < a.remaining ? b : a));
  return (
    <span className="nectar-boosts" data-testid="nectar-boosts" title={list}>
      <span className="sr-only">Boosted: {list}</span>
      <span className="boost-icons" aria-hidden>
        {boosts.map((b) => (
          <span key={b.id + b.label} className="boost-icon">
            <Icon char={b.icon} />
          </span>
        ))}
      </span>
      <strong aria-hidden>{formatFactor(total)}</strong>
      <span
        className="boost-time"
        aria-hidden
        style={
          {
            '--left': `${Math.min(100, (100 * next.remaining) / next.durationSec)}%`,
          } as React.CSSProperties
        }
      />
    </span>
  );
};

/** Nectar a second. Each release pops up what it added, however small. */
const NectarRate = ({ boosted }: { boosted: boolean }) => {
  const { state } = useGame();
  const { numberFormat } = state.settings;
  const rate = resourceRates(state).crystalis;
  const groups = totalKaleidoscopes(state);
  const [seen, setSeen] = useState({ groups, rate });
  const [gain, setGain] = useState<Pop | null>(null);
  if (seen.groups !== groups || seen.rate !== rate) {
    setSeen({ groups, rate });
    if (groups > seen.groups && rate > seen.rate) {
      const text = `+${formatSmallRate(rate - seen.rate, numberFormat)}`;
      setGain({ key: groups, text });
    }
  }
  return (
    <span className="nectar-rate" data-testid="rate-crystalis">
      <span className="nectar-per">per second:</span>{' '}
      <span className={boosted ? 'nectar-fine boosted' : 'nectar-fine'}>
        {formatFineRate(rate, numberFormat)}
        {boosted && (
          <span className="boost-motes" aria-hidden>
            <i />
            <i />
            <i />
          </span>
        )}
      </span>
      {gain && (
        <span
          key={gain.key}
          className="rate-gain"
          data-testid="rate-gain"
          aria-hidden
          onAnimationEnd={() => setGain(null)}
        >
          ▲ {gain.text}
        </span>
      )}
    </span>
  );
};

/**
 * The one number the whole game is about: how much, and how fast. It stays in
 * view while everything under it scrolls. The digits get a line to themselves
 * so they can be huge, with "trillion" and the rate beneath.
 */
export const NectarCard = () => {
  const { state, fmtLong } = useGame();
  const card = useHeightVar<HTMLElement>('--nectar-h');
  const { label, icon } = RESOURCES.crystalis;
  const amount = state.resources.crystalis;
  const rate = resourceRates(state).crystalis;
  const [digits, word] = fmtLong(amount).split(' ');
  const boosted = nectarBoosts(state).boosts.length > 0;
  const clicking = state.buffs.some((b) => b.id === 'kaleidoscopeBurst');
  return (
    <section
      aria-label={label}
      className={[
        'card nectar',
        !word && 'nectar-wordless',
        digits.length > 8 && 'nectar-long',
        clicking && 'nectar-clicking',
      ]
        .filter(Boolean)
        .join(' ')}
      data-testid="nectar"
      ref={card}
      style={
        {
          '--tone': TONES.crystalis,
          '--digits': digits.length,
        } as React.CSSProperties
      }
    >
      <h2 className="nectar-name">
        <Icon char={icon} /> {label}
      </h2>
      <span className="nectar-total" data-testid="amount-crystalis">
        <span className="nectar-digits">
          <TickingNumber
            value={amount}
            rate={rate}
            format={(n) => fmtLong(n).split(' ')[0]}
          />
        </span>
        {word && <span className="nectar-word"> {word}</span>}
      </span>
      <Boosts />
      <NectarRate boosted={boosted} />
      <GatherButton id="crystalis" />
    </section>
  );
};

const ResourceCard = ({ id }: { id: BaseResourceId }) => {
  const { state, fmt } = useGame();
  const { label, icon } = RESOURCES[id];
  const amount = state.resources[id];
  const cap = resourceCap(state, id);
  const rate = resourceRates(state)[id];
  const full = amount >= cap;
  const outlook = storageOutlook(state, id);
  const drainingSoon =
    outlook.kind === 'draining' && outlook.seconds < SOON_SEC;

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
        <span className="resource-amount" data-testid={`amount-${id}`}>
          <TickingNumber value={amount} rate={rate} cap={cap} format={fmt} />
        </span>
      </div>
      <ProgressBar
        value={amount}
        max={cap}
        tone={drainingSoon ? 'var(--warn)' : TONES[id]}
        label={`${label} storage`}
      />
      <div className="resource-meta">
        <span className={full ? 'cap full' : 'cap'}>
          / {fmt(cap)}
          {full && ' full'}
        </span>
        <RateChip id={id} brief />
      </div>
      <GatherButton id={id} />
    </div>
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
 * view, a slim dock pinned to the bottom keeps their buttons in reach. Nectar's card stays
 * pinned at the top.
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
        {STORED_IDS.map((id) => (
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
  const { ref, away } = useScrolledAway();
  return (
    <section className="card gather" data-testid="resource-bar">
      <h2 className="card-title">Gather</h2>
      <GatherDock shown={away} />
      <div className="resource-list" ref={ref}>
        {STORED_IDS.map((id) => (
          <ResourceCard key={id} id={id} />
        ))}
      </div>
      {import.meta.env.DEV && <DevTools />}
    </section>
  );
};

export default ResourceBar;
