import React from 'react';

interface Props {
  value: number;
  max: number;
  /** Colour of the fill: a CSS colour or variable. */
  tone?: string;
  label?: string;
}

/** A thin meter. Values past max show as a full bar. */
const ProgressBar = ({ value, max, tone, label }: Props) => {
  const pct = max > 0 ? Math.min(100, Math.max(0, (value / max) * 100)) : 0;
  return (
    <div
      className="bar"
      role="meter"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={max}
      aria-valuenow={Math.min(value, max)}
    >
      <div
        className="bar-fill"
        style={{
          width: `${pct}%`,
          ...(tone ? { background: tone } : {}),
        }}
      />
    </div>
  );
};

export default ProgressBar;
