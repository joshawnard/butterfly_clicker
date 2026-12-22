import React, { useState } from 'react';

import { useGame } from '../useGame';
import { MARKET, RESOURCES, TradeGood } from '../game/config';
import { formatDuration, formatSmallRate } from '../game/format';
import {
  bestDeal,
  buyPrice,
  canFillOrder,
  marketGoods,
  marketStock,
  maxBuy,
  maxSell,
  traderPurse,
  resourceCap,
  sellPrice,
  sellShare,
  usualPrice,
} from '../game/selectors';
import Icon, { IconText } from './Icon';
import MarketStall from './MarketStall';
import ProgressBar from './ProgressBar';

let popSeq = 0;

/** What an active event is doing to prices, if anything. */
const EVENT_NOTES: Record<string, string> = {
  rainstorm: '🌧️ Rainstorm: Water is half price',
  waspRaid: '🐝 Wasp raid: Mushrooms are dearer',
  festival: '🎉 Festival: selling pays more',
};

const Row = ({
  good,
  deal,
  onTrade,
}: {
  good: TradeGood;
  deal: boolean;
  onTrade: (good: TradeGood, amount: number, text: string) => void;
}) => {
  const { state, fmt } = useGame();
  const style = state.settings.numberFormat;
  const { icon, label } = RESOURCES[good];
  const price = buyPrice(state, good);
  const sell = sellPrice(state, good);
  const stock = marketStock(state, good);
  const fullStock = Math.floor(MARKET.stockShare * resourceCap(state, good));
  const canBuy = maxBuy(state, good);
  const have = Math.floor(state.resources[good]);
  const canSell = maxSell(state, good);
  const sellWhy =
    have < 1
      ? 'None to sell'
      : canSell < 1
        ? 'The trader is out of Nectar for now'
        : undefined;
  const drift = price / usualPrice(state, good);
  const why =
    stock < 1
      ? 'No stock'
      : resourceCap(state, good) - state.resources[good] < 1
        ? 'No room'
        : state.resources.crystalis < price
          ? 'Not enough Nectar'
          : undefined;

  const buy = (n: number) => {
    const got = Math.min(n, canBuy);
    onTrade(good, n, `+${fmt(got)} ${icon}`);
  };
  const sellSome = (n: number) => {
    const sold = Math.min(n, canSell);
    onTrade(good, -n, `+${fmt(sold * sell)} 🍯`);
  };

  return (
    <tr data-testid={`market-${good}`}>
      <td className="market-good">
        <div>
          <Icon char={icon} /> {label}{' '}
          {deal && (
            <span title="Best deal right now">
              <Icon char="🔥" />
            </span>
          )}
        </div>
        <ProgressBar
          value={stock}
          max={fullStock}
          tone="var(--mushrooms)"
          label={`${label} in stock`}
        />
        <small>
          {fmt(stock)} in stock · you have {fmt(have)}
        </small>
      </td>
      <td className="market-price">
        <span data-testid={`price-${good}`}>
          <Icon char="🍯" /> {formatSmallRate(price, style)}
        </span>
        <small className={drift > 1.02 ? 'down' : drift < 0.98 ? 'up' : ''}>
          {drift > 1.02 ? ' ▲' : drift < 0.98 ? ' ▼' : ''}
        </small>
        <div className="market-buttons">
          {[1, 10].map((n) => (
            <button
              key={n}
              aria-label={`Buy ${n} ${label}`}
              className="btn-small"
              disabled={canBuy < 1}
              onClick={() => buy(n)}
              title={why}
              type="button"
            >
              Buy {n}
            </button>
          ))}
          <button
            aria-label={`Buy as much ${label} as you can`}
            className="btn-small"
            disabled={canBuy < 1}
            onClick={() => buy(canBuy)}
            title={why ?? `Buy ${fmt(canBuy)} for 🍯 ${fmt(canBuy * price)}`}
            type="button"
          >
            Max
          </button>
        </div>
      </td>
      <td className="market-price">
        <span data-testid={`sell-${good}`}>
          sells <Icon char="🍯" /> {formatSmallRate(sell, style)}
        </span>
        <div className="market-buttons">
          <button
            aria-label={`Sell 10 ${label}`}
            className="btn-small"
            disabled={canSell < 1}
            onClick={() => sellSome(10)}
            title={sellWhy}
            type="button"
          >
            Sell 10
          </button>
          <button
            aria-label={`Sell all ${label}`}
            className="btn-small"
            disabled={canSell < 1}
            onClick={() => sellSome(canSell)}
            title={
              sellWhy ?? `Sell ${fmt(canSell)} for 🍯 ${fmt(canSell * sell)}`
            }
            type="button"
          >
            All
          </button>
        </div>
      </td>
    </tr>
  );
};

/** What the trader wants right now, for a good price. */
const Order = () => {
  const { state, dispatch, fmt } = useGame();
  const order = state.market.order;
  const left = formatDuration(state.market.nextShift);
  if (!order) {
    return (
      <p className="hint" data-testid="market-order">
        <Icon char="📜" /> The trader posts a new order in {left}.
      </p>
    );
  }
  const { icon, label } = RESOURCES[order.good];
  return (
    <div className="market-order" data-testid="market-order">
      <span>
        <Icon char="📜" /> <strong>Wanted:</strong> <Icon char={icon} />{' '}
        {fmt(order.amount)} {label} for <Icon char="🍯" /> {fmt(order.reward)}
        <small>
          {' '}
          · you have {fmt(state.resources[order.good])} · {left} left
        </small>
      </span>
      <button
        className="btn-primary btn-small"
        data-testid="fill-order"
        disabled={!canFillOrder(state)}
        onClick={() => dispatch({ type: 'FILL_ORDER' })}
        type="button"
      >
        Fill order
      </button>
    </div>
  );
};

/** The Trading Post: buy what you're short of, sell what's piling up. */
const Market = () => {
  const { state, dispatch, fmt } = useGame();
  const [pops, setPops] = useState<{ key: number; text: string }[]>([]);
  const goods = marketGoods(state);
  if (goods.length === 0) return null;
  const deal = bestDeal(state);
  const notes = state.events.active
    .map((e) => EVENT_NOTES[e.id])
    .filter(Boolean);

  const trade = (good: TradeGood, amount: number, text: string) => {
    dispatch({ type: 'TRADE', good, amount });
    setPops((p) => [...p.slice(-3), { key: ++popSeq, text }]);
  };

  return (
    <section className="card market" data-testid="market">
      <div className="market-head">
        <div className="market-stall-wrap">
          <MarketStall trades={state.market.trades} />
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
        </div>
        <div>
          <h2 className="card-title">The Toadstool Market</h2>
          <p className="hint">
            Prices change in{' '}
            <strong data-testid="market-shift">
              {formatDuration(state.market.nextShift)}
            </strong>
            . Selling pays {Math.round(sellShare(state) * 100)}% of the buying
            price.
          </p>
          <div className="market-purse" data-testid="market-purse">
            <span>
              Trader&apos;s purse: <Icon char="🍯" /> {fmt(traderPurse(state))}
            </span>
            <ProgressBar
              value={state.market.purse}
              max={1}
              tone="var(--crystalis)"
              label="Trader's purse"
            />
          </div>
          {notes.map((n) => (
            <p key={n} className="market-note">
              <IconText text={n} />
            </p>
          ))}
        </div>
      </div>
      <Order />
      <table className="table market-table">
        <tbody>
          {goods.map((g) => (
            <Row key={g} good={g} deal={g === deal} onTrade={trade} />
          ))}
        </tbody>
      </table>
    </section>
  );
};

export default Market;
