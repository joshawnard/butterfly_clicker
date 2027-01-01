import { useState } from 'react';

import { useGame } from '../useGame';
import { Cost, PLOTS, PlotId } from '../game/config';
import { formatDuration } from '../game/format';
import { pictureUrl } from '../game/pixelArt';
import { rarePicture } from '../game/rareArt';
import {
  FINDS,
  FindId,
  KEEPSAKES,
  KEEPSAKE_IDS,
  KeepsakeId,
  TRADER,
  isResident,
  keepsakeText,
} from '../game/rareGoods';
import {
  canBuyFind,
  canBuyKeepsake,
  findBlocked,
  findCost,
  findPlots,
  keepsakeCost,
  traderStarted,
} from '../game/trader';
import CostLabel from './CostLabel';

const Art = ({ id, size }: { id: FindId | KeepsakeId; size: number }) => (
  <img
    alt=""
    draggable={false}
    height={size}
    src={pictureUrl(rarePicture(id))}
    width={size}
  />
);

/** One thing on the stall: what it is, what it costs and a button. */
const Ware = ({
  id,
  name,
  description,
  cost,
  ready,
  blocked,
  keep = false,
  children,
  onBuy,
}: {
  id: FindId | KeepsakeId;
  name: string;
  description: string;
  cost: Cost;
  ready: boolean;
  blocked?: string | null;
  keep?: boolean;
  children?: React.ReactNode;
  onBuy: () => void;
}) => (
  <li className={keep ? 'ware is-keepsake' : 'ware'} data-testid={`ware-${id}`}>
    <Art id={id} size={66} />
    <div>
      <strong>{name}</strong>
      <p>{description}</p>
      {children}
      {blocked ? (
        <p className="hint">{blocked}</p>
      ) : (
        <CostLabel chips cost={cost} />
      )}
      <button
        aria-label={`Buy ${name}`}
        className="btn-primary"
        disabled={!ready}
        onClick={onBuy}
        type="button"
      >
        Buy
      </button>
    </div>
  </li>
);

const FindWare = ({ id }: { id: FindId }) => {
  const { state, dispatch } = useGame();
  const { name, description, forPlot } = FINDS[id];
  const plots = forPlot ? findPlots(state, id) : [];
  const [chosen, setChosen] = useState<PlotId | null>(null);
  // The newest plot, until you choose.
  const plot =
    chosen && plots.includes(chosen) ? chosen : (plots.at(-1) ?? undefined);
  return (
    <Ware
      blocked={findBlocked(state, id)}
      cost={findCost(state, id)}
      description={description}
      id={id}
      name={name}
      onBuy={() => dispatch({ type: 'BUY_FIND', find: id, plot })}
      ready={canBuyFind(state, id) && (!forPlot || plot !== undefined)}
    >
      {forPlot && (
        <select
          aria-label={`Plot for the ${name}`}
          onChange={(e) => setChosen(e.target.value as PlotId)}
          value={plot}
        >
          {plots.map((p) => (
            <option key={p} value={p}>
              {PLOTS[p].hostPlant}
            </option>
          ))}
        </select>
      )}
    </Ware>
  );
};

/** What you've collected so far, and what a full set brings. */
const Keepsakes = () => {
  const { keepsakes } = useGame().state.trader;
  const settled = isResident(keepsakes);
  return (
    <details className="keepsakes" data-testid="keepsakes">
      <summary>
        <span>
          Keepsakes {keepsakes.length}/{KEEPSAKE_IDS.length}
        </span>
        <span className="keepsake-row" aria-hidden>
          {KEEPSAKE_IDS.map((id) =>
            keepsakes.includes(id) ? (
              <Art key={id} id={id} size={33} />
            ) : (
              <i key={id}>?</i>
            )
          )}
        </span>
      </summary>
      <p className="hint">
        {settled
          ? `A full set! Every bonus is ${TRADER.residentBonus} times as big, garden income is +${TRADER.residentIncome * 100}%, and rare finds come every day.`
          : `Keepsakes are yours forever, through every new season. With ${TRADER.regularAt}, the trader brings two rare finds each visit. With all ${KEEPSAKE_IDS.length}, they move into your garden: every bonus is tripled, garden income goes up ${TRADER.residentIncome * 100}%, and rare finds come every day.`}
      </p>
      <ul>
        {KEEPSAKE_IDS.map((id) => {
          const owned = keepsakes.includes(id);
          return (
            <li key={id} className={owned ? undefined : 'is-missing'}>
              {owned ? <Art id={id} size={44} /> : <i aria-hidden>?</i>}
              <span>
                <b>{KEEPSAKES[id].name}</b>
                <small>{keepsakeText(id, keepsakes)}</small>
              </span>
            </li>
          );
        })}
      </ul>
    </details>
  );
};

/** The trader's rare goods: what they have today, or when they're back. */
const RareGoods = () => {
  const { state, dispatch } = useGame();
  const { visit, nextIn, keepsakes } = state.trader;
  if (!traderStarted(state) && keepsakes.length === 0) return null;
  const keepsake = visit?.keepsake;
  const any = visit && (visit.finds.length > 0 || keepsake);
  return (
    <section className="rare-goods" data-testid="rare-goods">
      <div className="market-shelf-head">
        <h3 className="subhead">Rare goods</h3>
        <small>
          {any
            ? `Here for ${formatDuration(visit.left)}`
            : `More in ${formatDuration(nextIn)}`}
        </small>
      </div>
      {any ? (
        <ul className="wares">
          {visit.finds.map((id) => (
            <FindWare key={id} id={id} />
          ))}
          {keepsake && (
            <Ware
              cost={keepsakeCost(state, keepsake)}
              description={`${keepsakeText(keepsake, keepsakes)}, forever.`}
              id={keepsake}
              keep
              name={KEEPSAKES[keepsake].name}
              onBuy={() => dispatch({ type: 'BUY_KEEPSAKE' })}
              ready={canBuyKeepsake(state)}
            />
          )}
        </ul>
      ) : (
        <p className="rare-none">
          I&apos;m keeping an eye out for something special. Save me some
          materials: I don&apos;t take Nectar for the rare things.
        </p>
      )}
      <Keepsakes />
    </section>
  );
};

export default RareGoods;
