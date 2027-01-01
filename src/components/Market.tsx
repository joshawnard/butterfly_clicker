import React, { useRef, useState } from 'react';

import { useGame } from '../useGame';
import { RESOURCES, TradeGood } from '../game/config';
import { formatDuration, formatSmallRate } from '../game/format';
import {
  bestDeal,
  buyPrice,
  canFillOrder,
  marketGoods,
  marketStock,
  maxBuy,
  maxSell,
  resourceCap,
  sellPrice,
  sellShare,
  traderPurse,
  usualPrice,
} from '../game/selectors';
import type { GameState } from '../game/state';
import Icon, { IconText } from './Icon';
import MarketStall from './MarketStall';
import ProgressBar from './ProgressBar';
import RareGoods from './RareGoods';

let popSeq = 0;

/** What an active event is doing to prices, if anything. */
const EVENT_NOTES: Record<string, string> = {
  rainstorm: '🌧️ Rainstorm: Water is half price',
  waspRaid: '🐝 Wasp raid: Mushrooms are dearer',
  festival: '🎉 Festival: selling pays more',
};

type Side = 'buy' | 'sell';

/** An exact count, or a share of the most you can trade, which keeps up as
 *  that changes. */
type Wanted = { count: number } | { share: number };

/** What you have the least of, for its store: a likely thing to need. */
const shortest = (state: GameState, goods: TradeGood[]): TradeGood =>
  goods.reduce((a, b) =>
    state.resources[b] / resourceCap(state, b) <
    state.resources[a] / resourceCap(state, a)
      ? b
      : a
  );

/** How far today's price is from usual, in whole percent. */
const priceShift = (state: GameState, good: TradeGood) =>
  Math.round((buyPrice(state, good) / usualPrice(state, good) - 1) * 100);

/** What's holding back the most you can buy, in words. */
const buyLimit = (state: GameState, good: TradeGood): string => {
  const stock = marketStock(state, good);
  const room = Math.floor(resourceCap(state, good) - state.resources[good]);
  const most = maxBuy(state, good);
  if (room < 1) return 'Your store is full.';
  if (stock < 1) return 'Sold out. The trader is fetching more.';
  if (most < 1) return "You can't afford any yet.";
  if (most === room) return 'enough to fill your store';
  if (most === stock) return 'all the trader has';
  return 'all you can afford';
};

const sellLimit = (state: GameState, good: TradeGood): string => {
  const have = Math.floor(state.resources[good]);
  if (have < 1) return 'You have none to sell.';
  if (maxSell(state, good) < 1)
    return 'The trader is out of Nectar for now. Their purse refills by itself.';
  return maxSell(state, good) === have
    ? 'all you have'
    : 'all the trader can pay for';
};

/** The same colour as the good's bar in the left column. */
const goodTone = (good: TradeGood) => {
  if (good === 'fertilizer' || good === 'water' || good === 'mushrooms')
    return `var(--${good})`;
  return RESOURCES[good].kind === 'raw' ? 'var(--muted)' : 'var(--accent)';
};

/** One crate on the trader's shelves: press it to trade at the counter. */
const Crate = ({
  good,
  side,
  chosen,
  deal,
  onChoose,
}: {
  good: TradeGood;
  side: Side;
  chosen: boolean;
  deal: boolean;
  onChoose: () => void;
}) => {
  const { state, fmt } = useGame();
  const { icon, label } = RESOURCES[good];
  const price = side === 'buy' ? buyPrice(state, good) : sellPrice(state, good);
  const shift = priceShift(state, good);
  // A high price is bad for buying, and good for selling.
  const favours = side === 'buy' ? shift < 0 : shift > 0;
  const have = state.resources[good];
  const cap = resourceCap(state, good);
  const wanted = state.market.order?.good === good;
  return (
    <button
      aria-label={label}
      aria-pressed={chosen}
      className="crate"
      data-testid={`market-${good}`}
      onClick={onChoose}
      type="button"
    >
      <span className="crate-flags">
        {wanted && (
          <span title="The trader wants this">
            <Icon char="📜" />
          </span>
        )}
        {deal && side === 'buy' && (
          <span title="Best deal right now">
            <Icon char="🔥" />
          </span>
        )}
      </span>
      <span className="crate-icon">
        <Icon char={icon} />
      </span>
      <span className="crate-name">{label}</span>
      <span className="crate-have">
        <ProgressBar
          value={have}
          max={cap}
          tone={goodTone(good)}
          label={`${label} you have`}
        />
        <small>you have {fmt(Math.floor(have))}</small>
      </span>
      <span className="crate-tag">
        <span data-testid={`price-${good}`}>
          <Icon char="🍯" />{' '}
          {formatSmallRate(price, state.settings.numberFormat)}
        </span>
        {Math.abs(shift) >= 2 && (
          <small className={favours ? 'up' : 'down'}>
            {shift > 0 ? `+${shift}` : `−${-shift}`}%
          </small>
        )}
      </span>
    </button>
  );
};

const SHARES = [
  { share: 0.1, label: '10%' },
  { share: 0.25, label: '25%' },
  { share: 0.5, label: 'Half' },
  { share: 1, label: 'Max' },
];

/** Your store of a good, with what the trade would add or take striped. */
const StoreBar = ({
  good,
  change,
}: {
  good: TradeGood;
  /** Positive when buying. */
  change: number;
}) => {
  const { state } = useGame();
  const have = state.resources[good];
  const cap = resourceCap(state, good);
  const pct = (n: number) => Math.min(100, Math.max(0, (n / cap) * 100));
  const kept = pct(Math.min(have, have + change));
  const after = pct(Math.max(have, have + change));
  return (
    <div
      aria-label={`Your ${RESOURCES[good].label} store`}
      aria-valuemax={cap}
      aria-valuemin={0}
      aria-valuenow={Math.min(have, cap)}
      className={`bar store-bar${change < 0 ? ' store-out' : ''}`}
      data-testid="store-bar"
      role="meter"
      style={{ '--tone': goodTone(good) } as React.CSSProperties}
    >
      <div className="bar-fill" style={{ width: `${kept}%` }} />
      <div className="store-change" style={{ width: `${after - kept}%` }} />
    </div>
  );
};

/** Where every trade happens: one good, how much, and what it comes to. */
const Counter = ({
  good,
  side,
  onSide,
  onTrade,
}: {
  good: TradeGood;
  side: Side;
  onSide: (side: Side) => void;
  onTrade: (amount: number, text: string) => void;
}) => {
  const { state, fmt } = useGame();
  const [wanted, setWanted] = useState<Wanted>({ share: 0.25 });
  const { icon, label } = RESOURCES[good];
  const buying = side === 'buy';
  const most = buying ? maxBuy(state, good) : maxSell(state, good);
  const price = buying ? buyPrice(state, good) : sellPrice(state, good);
  const amount =
    'count' in wanted
      ? Math.min(wanted.count, most)
      : Math.min(most, Math.max(1, Math.floor(most * wanted.share)));
  const nectar = amount * price;
  const shift = priceShift(state, good);
  const have = state.resources[good];
  const cap = resourceCap(state, good);
  const verb = buying ? 'Buy' : 'Sell';
  const limit = buying ? buyLimit(state, good) : sellLimit(state, good);

  return (
    <section
      aria-label="Trading counter"
      className="counter"
      data-testid="market-counter"
    >
      <div className="counter-sides" role="group" aria-label="Buy or sell">
        {(['buy', 'sell'] as const).map((s) => (
          <button
            key={s}
            aria-pressed={side === s}
            onClick={() => onSide(s)}
            type="button"
          >
            {s === 'buy' ? 'Buy' : 'Sell'}
          </button>
        ))}
      </div>

      <h3 className="counter-good">
        <Icon char={icon} /> {label}
      </h3>

      {most < 1 ? (
        <p className="counter-stop" data-testid="market-limit">
          {limit}
        </p>
      ) : (
        <>
          <div className="counter-amount">
            <label htmlFor="market-amount">How many?</label>
            <input
              id="market-amount"
              inputMode="numeric"
              max={most}
              min={1}
              onChange={(e) =>
                setWanted({
                  count: Math.max(0, Math.floor(Number(e.target.value)) || 0),
                })
              }
              type="number"
              value={amount || ''}
            />
          </div>
          <input
            aria-label={`How many ${label}`}
            className="counter-slider"
            max={most}
            min={1}
            onChange={(e) => setWanted({ count: Number(e.target.value) })}
            type="range"
            value={Math.max(1, amount)}
          />
          <div className="counter-shares">
            {SHARES.map(({ share, label: name }) => (
              <button
                key={name}
                aria-pressed={'share' in wanted && wanted.share === share}
                className="btn-small"
                onClick={() => setWanted({ share })}
                type="button"
              >
                {name}
              </button>
            ))}
          </div>
          <small className="counter-limit" data-testid="market-limit">
            Up to {fmt(most)}: {limit}
          </small>
        </>
      )}

      <dl className="counter-sum" data-testid="market-sum">
        <div>
          <dt>Each</dt>
          <dd>
            <Icon char="🍯" />{' '}
            {formatSmallRate(price, state.settings.numberFormat)}
            {Math.abs(shift) >= 2 && (
              <small>
                {' '}
                {Math.abs(shift)}% {shift > 0 ? 'above' : 'below'} usual
              </small>
            )}
          </dd>
        </div>
        <div>
          <dt>{buying ? 'You pay' : 'You get'}</dt>
          <dd className="counter-total">
            <Icon char="🍯" /> {fmt(nectar)}
          </dd>
        </div>
        <div>
          <dt>Your {label}</dt>
          <dd>
            {fmt(Math.floor(have))} →{' '}
            <strong>
              {fmt(Math.floor(have) + (buying ? amount : -amount))}
            </strong>
            {Number.isFinite(cap) && <small> / {fmt(cap)}</small>}
          </dd>
        </div>
        {Number.isFinite(cap) && (
          <div className="counter-store">
            <dt className="sr-only">Your store</dt>
            <dd>
              <StoreBar good={good} change={buying ? amount : -amount} />
            </dd>
          </div>
        )}
      </dl>

      <button
        className="btn-primary counter-go"
        data-testid="market-trade"
        disabled={amount < 1}
        onClick={() =>
          onTrade(
            buying ? amount : -amount,
            buying ? `+${fmt(amount)} ${icon}` : `+${fmt(nectar)} 🍯`
          )
        }
        type="button"
      >
        {verb} {amount > 0 ? `${fmt(amount)} ` : ''}
        {label}
      </button>

      {!buying && (
        <small className="counter-limit">
          Selling pays {Math.round(sellShare(state) * 100)}% of the buying
          price.
        </small>
      )}
    </section>
  );
};

/** What the trader has to spend, under their stall. */
const Purse = () => {
  const { state, fmt } = useGame();
  return (
    <div
      className="market-purse"
      data-testid="market-purse"
      title="The most the trader can pay you right now. It refills by itself."
    >
      <span>
        Purse: <Icon char="🍯" /> <strong>{fmt(traderPurse(state))}</strong>
      </span>
      <ProgressBar
        value={state.market.purse}
        max={1}
        tone="var(--crystalis)"
        label="Trader's purse"
      />
    </div>
  );
};

/** The trader, saying what they'd like right now, for a good price. */
const Order = () => {
  const { state, dispatch, fmt } = useGame();
  const order = state.market.order;
  if (!order) {
    return (
      <div className="market-order" data-testid="market-order">
        <p>
          Thank you kindly! I&apos;ll have a new order in{' '}
          {formatDuration(state.market.nextShift)}.
        </p>
      </div>
    );
  }
  const { icon, label } = RESOURCES[order.good];
  const have = Math.floor(state.resources[order.good]);
  const ready = canFillOrder(state);
  return (
    <div className="market-order" data-testid="market-order">
      <p>
        Could you bring me{' '}
        <strong>
          <Icon char={icon} /> {fmt(order.amount)} {label}
        </strong>
        ? I&apos;ll pay{' '}
        <strong>
          <Icon char="🍯" /> {fmt(order.reward)}
        </strong>
        .
      </p>
      <div className="market-order-foot">
        <button
          className="btn-primary"
          data-testid="fill-order"
          disabled={!ready}
          onClick={() => dispatch({ type: 'FILL_ORDER' })}
          type="button"
        >
          Hand it over
        </button>
        <small>
          {ready
            ? `You have ${fmt(have)}`
            : `You have ${fmt(have)}, ${fmt(order.amount - have)} short`}
          {' · '}
          {formatDuration(state.market.nextShift)} left
        </small>
      </div>
    </div>
  );
};

/** The Trading Post: pick a crate from the shelves, trade at the counter. */
const Market = () => {
  const { state, dispatch } = useGame();
  const [pops, setPops] = useState<{ key: number; text: string }[]>([]);
  const [side, setSide] = useState<Side>('buy');
  const goods = marketGoods(state);
  // Opens on what you're shortest of, and stays there until you choose.
  const [chosen, setChosen] = useState<TradeGood | null>(() =>
    goods.length > 0 ? shortest(state, goods) : null
  );
  const floor = useRef<HTMLDivElement>(null);
  if (goods.length === 0)
    return (
      <section className="card market" data-testid="market">
        <p className="hint">
          The trader is unpacking. They can trade once you gather something.
        </p>
      </section>
    );
  const good = chosen && goods.includes(chosen) ? chosen : goods[0];
  const deal = bestDeal(state);
  const choose = (g: TradeGood) => {
    setChosen(g);
    // On a phone the counter is below the shelves: bring it into view.
    floor.current
      ?.querySelector('.counter')
      ?.scrollIntoView?.({ block: 'nearest' });
  };
  const notes = state.events.active
    .map((e) => EVENT_NOTES[e.id])
    .filter(Boolean);

  return (
    <section className="card market" data-testid="market">
      <div className="market-head">
        <div className="market-stall-wrap">
          <MarketStall pixel={4} trades={state.market.trades} />
          {pops.map(({ key, text }) => (
            <span
              key={key}
              className="pop market-pop"
              aria-hidden
              onAnimationEnd={() =>
                setPops((p) => p.filter((pop) => pop.key !== key))
              }
            >
              <IconText text={text} />
            </span>
          ))}
          <Purse />
        </div>
        <div className="market-say">
          <h2 className="card-title">The Toadstool Market</h2>
          <Order />
        </div>
      </div>

      <RareGoods />

      <div className="market-shelf-head">
        <h3 className="subhead">
          {side === 'buy' ? 'What would you like?' : 'What are you selling?'}
        </h3>
        <small>
          New prices in{' '}
          <span data-testid="market-shift">
            {formatDuration(state.market.nextShift)}
          </span>
        </small>
      </div>
      {notes.map((n) => (
        <p key={n} className="market-note">
          <IconText text={n} />
        </p>
      ))}
      <div className="market-floor" ref={floor}>
        <div className="market-shelves" role="group" aria-label="Goods">
          {goods.map((g) => (
            <Crate
              key={g}
              chosen={g === good}
              deal={g === deal && priceShift(state, g) <= -2}
              good={g}
              onChoose={() => choose(g)}
              side={side}
            />
          ))}
        </div>
        <Counter
          // A fresh amount for each good, and each way of trading it.
          key={`${good}-${side}`}
          good={good}
          onSide={setSide}
          onTrade={(amount, text) => {
            dispatch({ type: 'TRADE', good, amount });
            setPops((p) => [...p.slice(-3), { key: ++popSeq, text }]);
          }}
          side={side}
        />
      </div>
    </section>
  );
};

export default Market;
