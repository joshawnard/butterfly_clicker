import React, { useEffect, useRef, useState } from 'react';

import { useGame } from '../useGame';
import { EVENT_IDS, EventId } from '../game/config';
import type { PlantSpriteDef } from '../game/plantSprites';
import {
  APHID,
  FAIRY,
  LEAF_FALLING,
  MAGPIE,
  MUSHROOM,
  NECTAR_JAR,
  PETAL,
  RAINDROP,
  SONGBIRD,
  STARTER_FLOWERS,
  SUNMOTE,
  WASP,
} from '../game/scenerySprites';
import Falling from './Falling';
import SpriteImg from './SpriteImg';

/** How long a visit lasts; matches the visitor-cross animation. */
const VISIT_MS = 7000;
/** Most visits shown at once, for when several events land together. */
const MAX_VISITS = 3;

type Visit =
  | { kind: 'cross'; def: PlantSpriteDef; count: number }
  | { kind: 'fall'; def: PlantSpriteDef; count: number; seconds: number }
  | { kind: 'pop'; def: PlantSpriteDef; count: number };

/** What each event looks like as it passes through the garden. */
const VISITS: Record<EventId, Visit> = {
  aphids: { kind: 'cross', def: APHID, count: 5 },
  waspRaid: { kind: 'cross', def: WASP, count: 5 },
  magpie: { kind: 'cross', def: MAGPIE, count: 1 },
  songbird: { kind: 'cross', def: SONGBIRD, count: 1 },
  fairyGift: { kind: 'cross', def: FAIRY, count: 1 },
  fairyDust: { kind: 'cross', def: FAIRY, count: 1 },
  fairyBloom: { kind: 'cross', def: FAIRY, count: 1 },
  rainstorm: { kind: 'fall', def: RAINDROP, count: 60, seconds: 0.9 },
  leafFall: { kind: 'fall', def: LEAF_FALLING, count: 16, seconds: 4 },
  festival: { kind: 'fall', def: PETAL, count: 30, seconds: 4 },
  crystalVein: { kind: 'pop', def: NECTAR_JAR, count: 6 },
  mushroomFlush: { kind: 'pop', def: MUSHROOM, count: 12 },
  goldenNoon: { kind: 'fall', def: SUNMOTE, count: 40, seconds: 5 },
  risingSpring: { kind: 'fall', def: RAINDROP, count: 30, seconds: 1.2 },
  turningSoil: { kind: 'pop', def: STARTER_FLOWERS[0], count: 14 },
  midnightFeast: { kind: 'pop', def: MUSHROOM, count: 20 },
};

const VisitSprites = ({ id, news }: { id: EventId; news?: string }) => {
  const visit = VISITS[id];
  // Point at a fairy and she stops to say what she did. The journal has the
  // same words, so this stays hidden from screen readers.
  if (visit.def === FAIRY)
    return (
      <>
        <span className="visit-cross visit-fairy" style={{ top: '40%' }}>
          <SpriteImg def={FAIRY} pixel={2.5} />
        </span>
        {news && <span className="fairy-tip">{news}</span>}
      </>
    );
  if (visit.kind === 'fall')
    return (
      <Falling
        className={`visit-fall visit-${id}`}
        count={visit.count}
        def={visit.def}
        seconds={visit.seconds}
      />
    );
  return (
    <>
      {Array.from({ length: visit.count }, (_, i) => (
        <SpriteImg
          key={i}
          className={`visit-${visit.kind}`}
          def={visit.def}
          pixel={visit.count === 1 ? 2.5 : 1.75}
          style={
            visit.kind === 'cross'
              ? {
                  top: `${35 + ((i * 17) % 40)}%`,
                  animationDelay: `${i * 0.35}s`,
                }
              : {
                  left: `${(i * 61.8 + 5) % 94}%`,
                  animationDelay: `${i * 0.12}s`,
                }
          }
        />
      ))}
    </>
  );
};

/**
 * Whoever an event brings through the garden: wasps, birds, fairies, rain.
 * An event starts its cooldown as it lands, so a cooldown going up is the cue.
 */
const Visitors = () => {
  const { state } = useGame();
  const { cooldowns } = state.events;
  const { log } = state;
  const root = useRef<HTMLDivElement>(null);
  const last = useRef(cooldowns);
  const seq = useRef(0);
  const timers = useRef(new Set<ReturnType<typeof setTimeout>>());
  const [visits, setVisits] = useState<
    { key: number; id: EventId; news?: string }[]
  >([]);

  useEffect(() => {
    const before = last.current;
    last.current = cooldowns;
    const news = [...log]
      .reverse()
      .find(({ text }) => text.startsWith('🧚'))
      ?.text.slice('🧚 '.length);
    const fresh = EVENT_IDS.filter(
      (id) => (cooldowns[id] ?? 0) > (before[id] ?? 0)
    ).map((id) => ({
      key: ++seq.current,
      id,
      news,
    }));
    if (fresh.length === 0) return;
    setVisits((v) => [...v, ...fresh].slice(-MAX_VISITS));
    const lastKey = fresh[fresh.length - 1].key;
    const leaveIn = (ms: number) => {
      const timer = setTimeout(() => {
        timers.current.delete(timer);
        // A fairy being read about stays until the pointer moves on.
        if (root.current?.querySelector('.visit-fairy:hover')) leaveIn(1000);
        else setVisits((v) => v.filter((x) => x.key > lastKey));
      }, ms);
      timers.current.add(timer);
    };
    leaveIn(VISIT_MS);
  }, [cooldowns, log]);

  useEffect(() => {
    const pending = timers.current;
    return () => pending.forEach(clearTimeout);
  }, []);

  return (
    <div className="visitors" ref={root} aria-hidden>
      {visits.map(({ key, id, news }) => (
        <div key={key} data-testid={`visitor-${id}`}>
          <VisitSprites id={id} news={news} />
        </div>
      ))}
    </div>
  );
};

export default Visitors;
