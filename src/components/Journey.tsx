import { useState } from 'react';

import { useGame } from '../useGame';
import { PLOTS } from '../game/config';
import { formatDuration } from '../game/format';
import { giftPicture } from '../game/giftArt';
import {
  MIGRANT,
  canDepart,
  hasArrived,
  legSeconds,
  nextStop,
  partySize,
} from '../game/journey';
import {
  GIFTS,
  GIFT_IDS,
  PostcardId,
  RARE_POSTCARDS,
  RARE_POSTCARD_IDS,
  SILVER_SCALE,
  STOPS,
  STOP_IDS,
  WAYS,
  Way,
  isRarePostcard,
  placeName,
  postcardDef,
  postcardIncome,
} from '../game/journeyRoute';
import { pictureUrl } from '../game/pixelArt';
import { postcardPicture } from '../game/postcardArt';
import ButterflySprite from './ButterflySprite';
import JourneyMap from './JourneyMap';
import ProgressBar from './ProgressBar';

const percent = (share: number) => Math.round(share * 100);

const TRIPS = ['First', 'Second', 'Third', 'Fourth', 'Fifth'];
const tripName = (n: number) => `${TRIPS[n] ?? `Number ${n + 1}`} trip`;

/** Where they are now, and what you can do about it. */
const JourneyStatus = () => {
  const { state, dispatch, fmt } = useGame();
  const { at, leg } = state.journey;

  if (leg && hasArrived(state)) {
    return (
      <div className="journey-status is-here" data-testid="journey-status">
        <ButterflySprite animate id={MIGRANT} pixel={2.5} />
        <div>
          <strong>They&apos;ve reached {placeName(leg.to)}!</strong>
          <button
            className="btn-primary"
            onClick={() => dispatch({ type: 'OPEN_MAIL' })}
            type="button"
          >
            See what they sent
          </button>
        </div>
      </div>
    );
  }

  if (leg) {
    return (
      <div className="journey-status" data-testid="journey-status">
        <ButterflySprite animate id={MIGRANT} pixel={2.5} />
        <div>
          <div className="journey-flying">
            <strong>Flying to {placeName(leg.to)}</strong>
            <b>{formatDuration(leg.left)}</b>
          </div>
          <div className="muted">
            {fmt(leg.size)} Monarchs, {WAYS[leg.way].doing}
          </div>
          <ProgressBar
            label={`Distance to ${placeName(leg.to)}`}
            max={leg.total}
            tone="var(--butterfly)"
            value={leg.total - leg.left}
          />
        </div>
      </div>
    );
  }

  const to = nextStop(at);
  const { unlocked, butterflies } = state.plots[MIGRANT];
  const size = partySize(state);
  const ready = Math.floor(butterflies);
  return (
    <div className="journey-next" data-testid="journey-status">
      <strong>
        {placeName(at)} to {placeName(to)}
      </strong>
      <div className="journey-ways">
        {(Object.keys(WAYS) as Way[]).map((way) => (
          <button
            key={way}
            disabled={!canDepart(state)}
            onClick={() => dispatch({ type: 'SEND_MONARCHS', way })}
            type="button"
          >
            <strong>{WAYS[way].label}</strong>
            <span>
              {legSeconds(to, way) / 3600} hours,{' '}
              {WAYS[way].gifts === 1 ? '1 gift' : `${WAYS[way].gifts} gifts`}
            </span>
          </button>
        ))}
      </div>
      <p className="hint">
        {unlocked
          ? `Takes ${fmt(size)} Monarchs waiting on your ${PLOTS[MIGRANT].hostPlant} (${fmt(ready)} there now).`
          : `Open the ${PLOTS[MIGRANT].hostPlant} plot again to send more Monarchs.`}
      </p>
    </div>
  );
};

/** What the last arrival brought. */
const JourneyNews = () => {
  const { news } = useGame().state.journey;
  if (!news) return null;
  return (
    <div className="journey-news" data-testid="journey-news" role="status">
      <strong>From {placeName(news.stop)}</strong>
      <ul>
        {news.gifts.map(({ id, note }) => (
          <li key={id}>
            <img
              alt=""
              height={44}
              src={pictureUrl(giftPicture(id))}
              width={44}
            />
            <span>
              <b>{GIFTS[id].name}</b>
              <small>{note}</small>
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
};

const PostcardArt = ({ id }: { id: PostcardId }) => (
  <img alt="" draggable={false} src={pictureUrl(postcardPicture(id))} />
);

interface ShelfProps {
  ids: readonly PostcardId[];
  shown: PostcardId | null;
  onShow: (id: PostcardId) => void;
}

/** A row of postcards: click one to read it. */
const Shelf = ({ ids, shown, onShow }: ShelfProps) => {
  const { postcards } = useGame().state.journey;
  return (
    <ul className="postcard-shelf">
      {ids.map((id) => {
        const { name } = postcardDef(id);
        const rare = isRarePostcard(id);
        return (
          <li key={id} className={rare ? 'is-rare' : undefined}>
            {postcards.includes(id) ? (
              <button
                aria-pressed={shown === id}
                className="postcard"
                data-testid={`postcard-${id}`}
                onClick={() => onShow(id)}
                type="button"
              >
                <PostcardArt id={id} />
                <b>{name}</b>
              </button>
            ) : (
              <div className="postcard is-missing">
                <span className="postcard-blank" aria-hidden>
                  ?
                </span>
                <b>{name}</b>
                {rare && <small>{RARE_POSTCARDS[id].hint}</small>}
              </div>
            )}
          </li>
        );
      })}
    </ul>
  );
};

/**
 * The Monarch's journey: send them from stop to stop, down to Mexico and
 * home again, and collect the postcards and gifts they send.
 */
const Journey = () => {
  const { state } = useGame();
  const { postcards, news, trips, at, leg, scales } = state.journey;
  const [picked, setPicked] = useState<PostcardId | null>(null);
  // Whatever's newest is on show, until you pick another.
  const newest = news?.postcards.at(-1) ?? postcards.at(-1) ?? null;
  const [lastNewest, setLastNewest] = useState(newest);
  if (newest !== lastNewest) {
    setLastNewest(newest);
    setPicked(null);
  }
  const shown = picked ?? newest;
  const common = STOP_IDS.filter((id) => postcards.includes(id)).length;
  const resting = !leg && at === STOPS.length - 1;

  return (
    <section className="card journey" data-testid="journey">
      <div className="card-title-row">
        <h2 className="card-title">The Monarch&apos;s journey</h2>
        <span className="muted">
          {tripName(resting ? Math.max(0, trips - 1) : trips)}
          {resting && ' finished'}
        </span>
      </div>
      <div className="journey-cols">
        <JourneyMap />
        <div className="journey-side">
          <JourneyStatus />
          <JourneyNews />
          {shown ? (
            <figure
              className={`postcard-open${isRarePostcard(shown) ? ' is-rare' : ''}`}
              data-testid="postcard-open"
            >
              <PostcardArt id={shown} />
              <figcaption>
                <strong>{postcardDef(shown).name}</strong>
                <span>{postcardDef(shown).title}</span>
                <p>{postcardDef(shown).fact}</p>
              </figcaption>
            </figure>
          ) : (
            <p className="hint">
              Every fall, Monarchs fly from Canada to the mountains of Mexico.
              In spring they turn back. Send some of yours, and they&apos;ll
              send home a postcard from every stop, and a gift or two. They keep
              flying while you&apos;re away.
            </p>
          )}
        </div>
      </div>

      <div className="card-title-row journey-heading">
        <h3 className="subhead">
          Postcards {common}/{STOP_IDS.length}
        </h3>
        {postcards.length > 0 && (
          <span data-testid="postcard-income">
            Garden income +{percent(postcardIncome(postcards))}%
          </span>
        )}
      </div>
      <Shelf ids={STOP_IDS} onShow={setPicked} shown={shown} />
      <h3 className="subhead">
        Rare postcards {postcards.length - common}/{RARE_POSTCARD_IDS.length}
      </h3>
      <Shelf ids={RARE_POSTCARD_IDS} onShow={setPicked} shown={shown} />

      <details className="journey-gifts">
        <summary>
          Gifts they might send
          {scales > 0 && (
            <span className="muted">
              {' '}
              · Silver scales {scales}/{SILVER_SCALE.max}: Monarch income +
              {percent(scales * SILVER_SCALE.income)}%
            </span>
          )}
        </summary>
        <ul>
          {GIFT_IDS.map((id) => (
            <li key={id}>
              <img
                alt=""
                height={44}
                src={pictureUrl(giftPicture(id))}
                width={44}
              />
              <span>
                <b>{GIFTS[id].name}</b>
                <small>{GIFTS[id].description}</small>
              </span>
            </li>
          ))}
        </ul>
      </details>
    </section>
  );
};

export default Journey;
