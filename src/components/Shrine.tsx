import React, { useState } from 'react';

import { useGame } from '../useGame';
import {
  DEITY_KINDS,
  DEVOTION,
  DEVOTION_LEVELS,
  EVENTS,
  PLOT_IDS,
  RESOURCES,
  SEASON,
  deityEvent,
  seasonReward,
  devotionUpgradeId,
  UPGRADES,
  wonderUpgradeId,
} from '../game/config';
import { DEITIES, DEITY_IDS, DeityId } from '../game/deities';
import { DEITY_SPRITES } from '../game/deitySprites';
import { formatDuration } from '../game/format';
import {
  canAfford,
  canStartSeason,
  hasUpgrade,
  offeringCost,
  plotsUnlocked,
  renounceCost,
  seasonNeeds,
  seasonsWith,
  wonderEta,
  wonderLaborRate,
  wonderMaterials,
  wonderProgress,
} from '../game/selectors';
import Icon from './Icon';
import CostLabel from './CostLabel';
import { JobRow } from './Gnomes';
import PixelSprite from './PixelSprite';
import ProgressBar from './ProgressBar';
import SeasonRecord from './SeasonRecord';
import WonderSprite from './WonderSprite';

const Portrait = ({ deity, pixel = 3 }: { deity: DeityId; pixel?: number }) => (
  <PixelSprite
    def={DEITY_SPRITES[deity]}
    pixel={pixel}
    className="deity-portrait"
    data={{ 'data-deity': deity }}
  />
);

/** What this deity does in the garden now and then. */
const DeityEvent = ({ deity }: { deity: DeityId }) => {
  const { label, blessingHint } = EVENTS[deityEvent(deity)];
  return (
    <>
      <em>{label}</em>, now and then. {blessingHint}
    </>
  );
};

/** A button that asks "are you sure?" before it acts. */
const ConfirmButton = ({
  label,
  confirmLabel,
  onConfirm,
  disabled,
  className,
  testId,
}: {
  label: string;
  confirmLabel: string;
  onConfirm: () => void;
  disabled?: boolean;
  className?: string;
  testId: string;
}) => {
  const [asking, setAsking] = useState(false);
  if (!asking) {
    return (
      <button
        className={className}
        data-testid={testId}
        disabled={disabled}
        onClick={() => setAsking(true)}
        type="button"
      >
        {label}
      </button>
    );
  }
  return (
    <span className="confirm-row">
      <button
        className={className}
        data-testid={`${testId}-confirm`}
        disabled={disabled}
        onClick={() => {
          setAsking(false);
          onConfirm();
        }}
        type="button"
      >
        {confirmLabel}
      </button>
      <button
        className="btn-small btn-ghost"
        onClick={() => setAsking(false)}
        type="button"
      >
        Cancel
      </button>
    </span>
  );
};

const DeityChoice = () => {
  const { state, dispatch } = useGame();
  return (
    <section className="card shrine" data-testid="shrine-choose">
      <h2 className="card-title">🛕 Choose a deity</h2>
      <p className="hint">
        Follow one deity for a bonus while you follow them, and a wonder your
        gnomes can build for a much stronger gift. Finish a season with them for
        a reward you keep forever. All three add up. You can renounce later, but
        it costs dearly and loses the first two.
      </p>
      <div className="deity-grid">
        {DEITY_IDS.map((id) => {
          const deity = DEITIES[id];
          const kind = DEITY_KINDS[id];
          return (
            <article
              key={id}
              className={`deity-card deity-${id}`}
              data-testid={`deity-${id}`}
            >
              <div className="deity-head">
                <Portrait deity={id} />
                <div>
                  <h3>{deity.name}</h3>
                  <span className="deity-title">
                    {deity.title} · <Icon char={RESOURCES[deity.domain].icon} />{' '}
                    {RESOURCES[deity.domain].label}
                  </span>
                </div>
              </div>
              <p className="deity-lore">{deity.lore}</p>
              <p>
                <strong>While you follow:</strong> {kind.blessing}
              </p>
              <p>
                <strong>Event:</strong> <DeityEvent deity={id} />
              </p>
              <p>
                <strong>Wonder&apos;s gift:</strong> {kind.gift} Build the{' '}
                {deity.wonder} for the <em>{deity.gift}</em>, yours for this
                season.
              </p>
              <p>
                <strong>Season reward, kept forever:</strong>{' '}
                {seasonReward(id, seasonsWith(state, id) + 1).description}
                {seasonsWith(state, id) > 0 && (
                  <span className="gift-got">
                    {' '}
                    Grows to level {seasonsWith(state, id) + 1}
                  </span>
                )}
              </p>
              <ConfirmButton
                className="btn-small"
                label={`Follow ${deity.name}`}
                confirmLabel={`Yes, follow ${deity.name}`}
                onConfirm={() => dispatch({ type: 'CHOOSE_DEITY', deity: id })}
                testId={`follow-${id}`}
              />
            </article>
          );
        })}
      </div>
    </section>
  );
};

const Wonder = ({ deity }: { deity: DeityId }) => {
  const { state, dispatch, fmt, fmtRate } = useGame();
  const def = DEITIES[deity];
  const progress = wonderProgress(state);
  const { complete, stalled } = state.devotion;
  const gift = wonderUpgradeId(deity);
  const giftDef = UPGRADES[gift];
  const owned = hasUpgrade(state, gift);
  const eta = wonderEta(state);

  return (
    <section className="card wonder" data-testid="wonder">
      <div className="card-title-row">
        <h2 className="card-title">
          <Icon char={complete ? '✨' : '🏗️'} /> {def.wonder}
        </h2>
        {stalled && (
          <span className="badge stalled" data-testid="wonder-stalled">
            Waiting for <Icon char={RESOURCES[stalled].icon} />{' '}
            {RESOURCES[stalled].label}
          </span>
        )}
      </div>
      <div className="wonder-body">
        <WonderSprite deity={deity} progress={progress} />
        <div className="wonder-info">
          <div className="plot-stat">
            <span data-testid="wonder-progress">
              {complete ? 'Complete!' : `${(progress * 100).toFixed(1)}% built`}
            </span>
            <ProgressBar
              value={progress}
              max={1}
              tone="var(--accent)"
              label={`${def.wonder} progress`}
            />
          </div>
          {!complete && (
            <>
              <small className="hint" data-testid="wonder-eta">
                {wonderLaborRate(state) > 0
                  ? `${fmtRate(wonderLaborRate(state))} labor/s · about ${formatDuration(eta)} left`
                  : 'Assign Wonder Builders to start building.'}
              </small>
              <table className="table jobs">
                <tbody>
                  <JobRow job="builder" />
                </tbody>
              </table>
              <ul className="wonder-materials">
                {wonderMaterials(state).map(
                  ({ resource, delivered, total }) => (
                    <li
                      key={resource}
                      data-testid={`wonder-material-${resource}`}
                    >
                      <Icon char={RESOURCES[resource].icon} /> {fmt(delivered)}{' '}
                      / {fmt(total)} {RESOURCES[resource].label}
                    </li>
                  )
                )}
              </ul>
            </>
          )}
          {complete && (
            <div className="wonder-gift" data-testid="wonder-gift">
              <strong>{giftDef.label}</strong>
              <p>{giftDef.description}</p>
              {owned ? (
                <span className="badge owned">Received</span>
              ) : (
                <button
                  data-testid={`buy-upgrade-${gift}`}
                  disabled={!canAfford(state, giftDef.cost)}
                  onClick={() =>
                    dispatch({ type: 'BUY_UPGRADE', upgrade: gift })
                  }
                  type="button"
                >
                  Accept the gift · <CostLabel cost={giftDef.cost} />
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  );
};

/** Devotion titles, one per ten levels. */
const DEVOTION_TITLES = [
  'Curious Visitor',
  'Occasional Offerer',
  'Regular',
  'Devotee',
  'Enthusiast',
  'True Believer',
  'Zealot',
  'Fan Club President',
  'Very, Very Devoted',
  'Slightly Too Devoted',
  'Chosen One',
];

/** Offerings to your deity, and the upgrades they unlock. */
const Devotion = ({ deity }: { deity: DeityId }) => {
  const { state, dispatch } = useGame();
  const level = state.devotion.level;
  const cost = offeringCost(state);
  const shownLevels = DEVOTION_LEVELS.filter((at) => at <= level + 20);
  const hiddenLevels = DEVOTION_LEVELS.length - shownLevels.length;
  return (
    <section className="card devotion" data-testid="devotion">
      <div className="card-title-row">
        <h2 className="card-title">🙏 Devotion</h2>
        <span className="devotion-title" data-testid="devotion-level">
          {DEVOTION_TITLES[Math.floor(level / 10)]} · {level}/
          {DEVOTION.maxLevel}
        </span>
      </div>
      <ProgressBar
        value={level}
        max={DEVOTION.maxLevel}
        tone="var(--butterfly)"
        label="Devotion"
      />
      {!state.devotion.complete ? (
        <p className="hint" data-testid="devotion-locked">
          Finish the {DEITIES[deity].wonder} and {DEITIES[deity].name} will
          start accepting offerings.
        </p>
      ) : cost ? (
        <div className="devotion-offer">
          <button
            className="btn-primary"
            data-testid="make-offering"
            disabled={!canAfford(state, cost)}
            onClick={() => dispatch({ type: 'MAKE_OFFERING' })}
            type="button"
          >
            Make an offering
          </button>{' '}
          <CostLabel cost={cost} chips />
        </div>
      ) : (
        <p className="hint">
          {DEITIES[deity].name} could not possibly be more pleased.
        </p>
      )}
      <ul className="devotion-unlocks">
        {/* What's unlocked, plus the next two; the rest stay a surprise. */}
        {shownLevels.map((at) => {
          const id = devotionUpgradeId(deity, at);
          const owned = hasUpgrade(state, id);
          return (
            <li
              key={at}
              className={level >= at ? 'unlocked' : ''}
              data-testid={`devotion-unlock-${at}`}
            >
              <span className="devotion-at">Level {at}</span>{' '}
              <strong>{UPGRADES[id].label}</strong>
              <small> {UPGRADES[id].description}</small>
              {owned && <span className="devotion-ready"> ✓</span>}
            </li>
          );
        })}
      </ul>
      {hiddenLevels > 0 && (
        <p className="hint devotion-more">
          …and {hiddenLevels} more for the truly devoted.
        </p>
      )}
    </section>
  );
};

/** Starting the garden again, for a reward that lasts. */
const NewSeason = ({ deity }: { deity: DeityId }) => {
  const { state, dispatch } = useGame();
  const { count } = state.seasons;
  const times = seasonsWith(state, deity);
  const reward = seasonReward(deity, times + 1).description;
  const needs = seasonNeeds(state);
  const { name, wonder } = DEITIES[deity];
  const steps: [boolean, string][] = [
    [
      needs.plots,
      `Open all ${PLOT_IDS.length} plots (${plotsUnlocked(state)} so far)`,
    ],
    [needs.wonder, `Finish the ${wonder}`],
  ];
  return (
    <section className="card new-season" data-testid="new-season">
      <div className="card-title-row">
        <h2 className="card-title">🌱 New Season</h2>
        <span className="muted">Season {count + 1}</span>
      </div>
      <p>
        Let the garden go to seed and grow it again from nothing, faster than
        before. It&apos;s up to you: this garden can go on for as long as you
        like.
      </p>
      <ul className="season-needs">
        {steps.map(([done, text]) => (
          <li key={text} className={done ? 'done' : ''}>
            {done ? '✓' : '○'} {text}
            {done && <span className="sr-only"> (done)</span>}
          </li>
        ))}
      </ul>
      <dl className="season-terms">
        <dt>You gain, for good</dt>
        <dd>
          Garden income +{SEASON.gardenIncome * 100}% each season
          {times > 0
            ? `, and ${name}'s season reward grows to level ${times + 1}: ${reward}`
            : `, and ${name}'s season reward: ${reward}`}
        </dd>
        <dt>You keep</dt>
        <dd>
          Achievements, stats, settings, and every wonder you&apos;ve finished,
          still standing in the garden.
        </dd>
        <dt>You start again with</dt>
        <dd>
          Plots, butterflies, resources, upgrades, buildings, gnomes and
          devotion.
        </dd>
      </dl>
      <ConfirmButton
        className="btn-primary"
        label="Start a New Season"
        confirmLabel="Yes, start again from nothing"
        disabled={!canStartSeason(state)}
        onConfirm={() => dispatch({ type: 'NEW_SEASON' })}
        testId="start-season"
      />
      <small className="hint renounce-note">
        This can&apos;t be undone. Export your save in Settings first if you
        might want this garden back.
      </small>
    </section>
  );
};

const Shrine = () => {
  const { state, dispatch } = useGame();
  if (!hasUpgrade(state, 'shrine')) return null;
  const deity = state.devotion.deity;
  if (!deity)
    return (
      <div className="shrine-page">
        <SeasonRecord />
        <DeityChoice />
      </div>
    );

  const def = DEITIES[deity];
  const cost = renounceCost(state);
  return (
    <div className="shrine-page">
      <section className={`card shrine deity-${deity}`} data-testid="shrine">
        <div className="deity-head">
          <Portrait deity={deity} pixel={4} />
          <div>
            <h2 className="card-title">
              {def.name}, {def.title}
            </h2>
            <p className="deity-lore">{def.lore}</p>
            <p data-testid="blessing">
              <strong>While you follow:</strong> {DEITY_KINDS[deity].blessing}
            </p>
            <p data-testid="deity-event">
              <strong>Event:</strong> <DeityEvent deity={deity} />
            </p>
          </div>
        </div>
      </section>
      <Wonder deity={deity} />
      <Devotion deity={deity} />
      <NewSeason deity={deity} />
      <SeasonRecord />
      <div className="renounce" data-testid="renounce">
        <ConfirmButton
          className="btn-small btn-ghost"
          label={`Renounce ${def.name}`}
          confirmLabel="Renounce: lose their bonus, devotion and the wonder's gift"
          disabled={!canAfford(state, cost)}
          onConfirm={() => dispatch({ type: 'RENOUNCE_DEITY' })}
          testId="renounce-deity"
        />{' '}
        <CostLabel cost={cost} chips />
        <small className="hint renounce-note">
          Renouncing loses their bonus, your devotion and its upgrades, and the
          wonder&apos;s gift. A finished wonder stays in the garden, but its
          gift means building it again. Materials and offerings are not
          returned.
        </small>
      </div>
    </div>
  );
};

export default Shrine;
