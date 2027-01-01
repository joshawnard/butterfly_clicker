import React, { useEffect, useState } from 'react';

import { useGame } from '../useGame';
import {
  BASE_RESOURCE_IDS,
  DAY_NIGHT,
  DAY_PHASES,
  EVENTS,
  EVENT_IDS,
  EventId,
  PLOTS,
  PlotId,
  RESOURCES,
  RESOURCE_IDS,
  SIGHTING_OUTCOMES,
  SightingOutcome,
} from '../game/config';
import type { DevOp } from '../game/devTools';
import { TARGETED_EVENTS, canTrigger, plantedPlots } from '../game/events';
import { DEITIES, DEITY_IDS } from '../game/deities';
import { hasUpgrade } from '../game/selectors';
import Icon from './Icon';

const AMOUNTS = [
  { label: '10K', value: 1e4 },
  { label: '1M', value: 1e6 },
  { label: '1B', value: 1e9 },
  { label: '1T', value: 1e12 },
];

const SKIPS = [
  { label: '1 minute', seconds: 60 },
  { label: '10 minutes', seconds: 600 },
  { label: '1 hour', seconds: 3600 },
  { label: '8 hours', seconds: 28_800 },
];

const SPEEDS = [1, 5, 20, 100];
/** How often a sped-up game gets its extra time. */
const SPEED_STEP_MS = 250;

const EVENT_ICONS: Record<EventId, string> = {
  aphids: '🐛',
  rainstorm: '🌧️',
  waspRaid: '🐝',
  festival: '🎉',
  crystalVein: '🍯',
  leafFall: '🍂',
  mushroomFlush: '🍄',
  magpie: '🐦',
  songbird: '🐦',
  fairyGift: '🧚',
  fairyDust: '🧚',
  fairyBloom: '🧚',
  goldenNoon: '🍯',
  risingSpring: '💧',
  turningSoil: '🍂',
  midnightFeast: '🍄',
};

const MATERIALS = RESOURCE_IDS.filter(
  (id) => !(BASE_RESOURCE_IDS as readonly string[]).includes(id)
);

const Section = ({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) => (
  <section className="dev-section" aria-label={`Dev tools: ${title}`}>
    <h3>{title}</h3>
    {children}
  </section>
);

const Tool = ({
  icon,
  children,
  ...rest
}: { icon?: string } & React.ButtonHTMLAttributes<HTMLButtonElement>) => (
  <button type="button" {...rest}>
    {icon && (
      <span aria-hidden>
        <Icon char={icon} />
      </span>
    )}
    <span>{children}</span>
  </button>
);

/** One of a few choices, as a row of joined buttons. */
const Choice = <T,>({
  label,
  options,
  value,
  onPick,
}: {
  label: string;
  options: { label: string; value: T }[];
  value: T;
  onPick: (value: T) => void;
}) => (
  <div className="dev-choice" role="group" aria-label={label}>
    {options.map((o) => (
      <button
        key={o.label}
        aria-pressed={o.value === value}
        onClick={() => onPick(o.value)}
        type="button"
      >
        {o.label}
      </button>
    ))}
  </div>
);

/** Test controls, in the dev build only. */
const DevTools = () => {
  const { state, dispatch } = useGame();
  const [amount, setAmount] = useState(AMOUNTS[0].value);
  // Off: Skip is time away (no random events, a summary). On: played live.
  const [withEvents, setWithEvents] = useState(false);
  const [speed, setSpeed] = useState(1);
  const [plot, setPlot] = useState<PlotId | ''>('');
  const [outcome, setOutcome] = useState<SightingOutcome | ''>('');
  const dev = (op: DevOp) => dispatch({ type: 'DEV', ...op });

  useEffect(() => {
    if (speed === 1) return;
    const timer = setInterval(
      () =>
        dispatch({ type: 'TICK', dt: (speed - 1) * (SPEED_STEP_MS / 1000) }),
      SPEED_STEP_MS
    );
    return () => clearInterval(timer);
  }, [dispatch, speed]);

  return (
    <details className="dev-tools">
      <summary>Dev tools</summary>

      <Section title="Resources">
        <Choice
          label="Amount to add"
          options={AMOUNTS}
          value={amount}
          onPick={setAmount}
        />
        <div className="dev-grid">
          {BASE_RESOURCE_IDS.map((resource) => (
            <Tool
              key={resource}
              icon={RESOURCES[resource].icon}
              onClick={() => dispatch({ type: 'CHEAT', resource, amount })}
            >
              {RESOURCES[resource].label}
            </Tool>
          ))}
          <Tool
            onClick={() =>
              MATERIALS.forEach((resource) =>
                dispatch({ type: 'CHEAT', resource, amount: 500 })
              )
            }
          >
            +500 of each material
          </Tool>
          <Tool onClick={() => dev({ op: 'fill' })}>Fill all stores</Tool>
        </div>
      </Section>

      <Section title="Time">
        <div className="dev-grid">
          {SKIPS.map(({ label, seconds }) => (
            <Tool
              key={label}
              onClick={() =>
                dispatch(
                  withEvents
                    ? { type: 'TICK', dt: seconds }
                    : { type: 'SKIP', seconds }
                )
              }
            >
              Skip {label}
            </Tool>
          ))}
        </div>
        <label className="dev-field">
          <input
            checked={withEvents}
            onChange={(e) => setWithEvents(e.target.checked)}
            type="checkbox"
          />
          Random events while skipping
        </label>
        <div className="dev-field">
          Speed
          <Choice
            label="Game speed"
            options={SPEEDS.map((s) => ({ label: `${s}×`, value: s }))}
            value={speed}
            onPick={setSpeed}
          />
        </div>
      </Section>

      <Section title="Day and night">
        <div className="dev-grid">
          {DAY_PHASES.map((phase) => (
            <Tool key={phase} onClick={() => dev({ op: 'time', phase })}>
              {DAY_NIGHT[phase].label}
            </Tool>
          ))}
        </div>
      </Section>

      <Section title="Events">
        <label className="dev-field">
          Send to
          <select
            title="Where fairies and the songbird go"
            onChange={(e) => setPlot(e.target.value as PlotId | '')}
            value={plot}
          >
            <option value="">Any plot</option>
            {plantedPlots(state).map((id) => (
              <option key={id} value={id}>
                {PLOTS[id].hostPlant}
              </option>
            ))}
          </select>
        </label>
        <div className="dev-grid">
          {EVENT_IDS.map((event) => {
            const ready = canTrigger(state, event);
            return (
              <Tool
                key={event}
                disabled={!ready}
                icon={EVENT_ICONS[event]}
                onClick={() =>
                  dev({
                    op: 'event',
                    event,
                    plot:
                      plot && TARGETED_EVENTS.includes(event)
                        ? plot
                        : undefined,
                  })
                }
                title={ready ? undefined : 'Nothing for it to act on yet'}
              >
                {EVENTS[event].label}
              </Tool>
            );
          })}
        </div>
        <Tool onClick={() => dev({ op: 'calm' })}>
          End all events, buffs and cooldowns
        </Tool>
      </Section>

      <Section title="Deity">
        <div className="dev-grid">
          {DEITY_IDS.map((id) => (
            <Tool
              key={id}
              aria-pressed={state.devotion.deity === id}
              icon={RESOURCES[DEITIES[id].domain].icon}
              onClick={() => dev({ op: 'deity', deity: id })}
              title={`Follow ${DEITIES[id].name} from the start, for free`}
            >
              {DEITIES[id].name}
            </Tool>
          ))}
        </div>
      </Section>

      <Section title="Rare sightings">
        <label className="dev-field">
          Reward
          <select
            onChange={(e) => setOutcome(e.target.value as SightingOutcome | '')}
            value={outcome}
          >
            <option value="">Random</option>
            {SIGHTING_OUTCOMES.map(({ id, label }) => (
              <option key={id} value={id}>
                {label}
              </option>
            ))}
          </select>
        </label>
        <Tool
          onClick={() => dev({ op: 'sighting', outcome: outcome || undefined })}
        >
          Spawn a sighting
        </Tool>
      </Section>

      <Section title="Progress">
        <div className="dev-grid">
          <Tool onClick={() => dev({ op: 'plot' })}>Open next plot</Tool>
          <Tool onClick={() => dev({ op: 'plants', count: 10 })}>
            +10 plants per plot
          </Tool>
          <Tool onClick={() => dev({ op: 'butterflies' })}>
            Ready every release
          </Tool>
          <Tool onClick={() => dev({ op: 'chrysalises' })}>
            Ready chrysalises
          </Tool>
          <Tool onClick={() => dev({ op: 'golden' })}>
            Ripen golden chrysalis
          </Tool>
          <Tool onClick={() => dev({ op: 'dust' })}>+5 gold dust</Tool>
          <Tool onClick={() => dev({ op: 'arrive' })}>Land the Monarchs</Tool>
          <Tool onClick={() => dev({ op: 'postcards' })}>All postcards</Tool>
          <Tool onClick={() => dev({ op: 'trader' })}>Rare goods now</Tool>
          <Tool onClick={() => dev({ op: 'keepsakes' })}>
            All keepsakes but one
          </Tool>
          <Tool onClick={() => dev({ op: 'upgrades' })}>
            Get offered upgrades
          </Tool>
          <Tool
            disabled={!state.devotion.deity}
            onClick={() => dev({ op: 'season' })}
            title={state.devotion.deity ? undefined : 'Follow a deity first'}
          >
            Ready a New Season
          </Tool>
          <Tool
            disabled={!hasUpgrade(state, 'tradingPost')}
            onClick={() => dev({ op: 'order' })}
            title={
              hasUpgrade(state, 'tradingPost')
                ? undefined
                : 'Needs the Trading Post'
            }
          >
            New trader&apos;s order
          </Tool>
        </div>
      </Section>
    </details>
  );
};

export default DevTools;
