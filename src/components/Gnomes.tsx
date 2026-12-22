import React from 'react';

import { useGame } from '../useGame';
import { BUILDINGS, GNOME_UPKEEP, JOBS, JobId } from '../game/config';
import {
  availableJobs,
  canAfford,
  happiness,
  hasUpgrade,
  hireCost,
  housing,
  jobOutputLabel,
  jobSlots,
  mushroomBalance,
  settlementTitle,
  unemployed,
  workMultiplier,
} from '../game/selectors';
import { formatRate } from '../game/format';
import { SETTLEMENT_SPRITES } from '../game/isoSprites';
import { GNOME_SPRITES, IDLE_GNOME } from '../game/villageSprites';
import Icon, { IconText } from './Icon';
import CostLabel from './CostLabel';
import SpriteImg from './SpriteImg';

export const JobRow = ({ job }: { job: JobId }) => {
  const { state, dispatch } = useGame();
  const def = JOBS[job];
  const count = state.jobs[job];
  const slots = jobSlots(state, job);
  const label = def.label;

  return (
    <tr data-testid={`job-${job}`}>
      <td>
        <div className="with-sprite">
          <SpriteImg def={GNOME_SPRITES[job]} />
          <div className="job-name">
            <div>{label}</div>
            <small className="job-desc">{def.description}</small>
            <small className="job-output" data-testid={`job-output-${job}`}>
              <IconText text={jobOutputLabel(state, job)} />
            </small>
          </div>
        </div>
      </td>
      <td>
        <button
          aria-label={`Remove ${label}`}
          disabled={count <= 0}
          onClick={() => dispatch({ type: 'ASSIGN_JOB', job, delta: -1 })}
          type="button"
        >
          {'<'}
        </button>
      </td>
      <td className="job-count">
        {count}
        {Number.isFinite(slots) && ` / ${slots}`}
      </td>
      <td>
        <button
          aria-label={`Add ${label}`}
          disabled={unemployed(state) <= 0 || count >= slots}
          onClick={() => dispatch({ type: 'ASSIGN_JOB', job, delta: 1 })}
          type="button"
        >
          {'>'}
        </button>
      </td>
    </tr>
  );
};

const Gnomes = () => {
  const { state, dispatch } = useGame();
  if (!hasUpgrade(state, 'gnomeVillage')) return null;

  const room = housing(state);
  const cost = hireCost(state);
  const jobs = availableJobs(state);
  const gatherers = jobs.filter((j) => !JOBS[j].building);
  const specialists = jobs.filter((j) => JOBS[j].building);
  const mood = happiness(state);
  const food = mushroomBalance(state);

  return (
    <section className="card" data-testid="gnomes">
      <h2 className="card-title">
        <SpriteImg def={IDLE_GNOME} pixel={1.25} /> Gnomes
      </h2>
      <div className="settlement" data-testid="settlement">
        <SpriteImg
          def={SETTLEMENT_SPRITES[settlementTitle(state)]}
          pixel={1.25}
        />
        {settlementTitle(state)}
      </div>
      <div>
        Population: {state.population} / {room}
      </div>
      <div>Unemployed: {unemployed(state)}</div>
      <div title="Happy gnomes work faster. Garden butterflies cheer them up; idle gnomes grumble.">
        Happiness: {Math.round(mood)}% ({workMultiplier(state).toFixed(2)}×
        work)
      </div>
      <div
        data-testid="food-balance"
        title="Each gnome eats Mushrooms. Foragers gather them."
      >
        Food:{' '}
        <span className={food < 0 ? 'rate down' : 'rate up'}>
          {formatRate(food)} <Icon char="🍄" />
          /s
        </span>
      </div>
      {state.hunger.starving && state.population > 0 && (
        <div className="warn" role="status" data-testid="hunger-warning">
          Your gnomes are hungry! Gnomes start leaving after{' '}
          {Math.ceil(GNOME_UPKEEP.graceSec)}s without food.
        </div>
      )}
      <button
        disabled={state.population >= room || !canAfford(state, cost)}
        onClick={() => dispatch({ type: 'HIRE_GNOME' })}
        type="button"
      >
        Hire Gnome
      </button>{' '}
      <CostLabel cost={cost} chips />
      {state.population >= room && (
        <div>
          <small className="hint">Build housing to hire more.</small>
        </div>
      )}
      <table className="table jobs">
        <tbody>
          {gatherers.map((job) => (
            <JobRow key={job} job={job} />
          ))}
        </tbody>
      </table>
      {specialists.length > 0 && (
        <>
          <h3 className="subhead">Workshops</h3>
          <table className="table jobs">
            <tbody>
              {specialists.map((job) => (
                <JobRow key={job} job={job} />
              ))}
            </tbody>
          </table>
          <small className="hint">
            Specialists work only in their workshop:{' '}
            {specialists
              .map((j) => BUILDINGS[JOBS[j].building!].label)
              .join(', ')}
            .
          </small>
        </>
      )}
    </section>
  );
};

export default Gnomes;
