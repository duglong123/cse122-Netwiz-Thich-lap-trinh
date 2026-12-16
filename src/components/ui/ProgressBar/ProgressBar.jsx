import React from 'react';
import styles from './ProgressBar.module.css';

export const ProgressBar = ({
  value,
  max = 100,
  label,
  color = 'var(--yellow)',
  size = 'md',
}) => {
  const pct = max > 0 ? Math.min(100, Math.max(0, Math.round((value / max) * 100))) : 0;
  return (
    <div className={styles.root}>
      {label && (
        <div className={styles.labelRow}>
          <span>{label}</span>
          <strong className={`mono ${styles.labelValue}`}>{pct}%</strong>
        </div>
      )}
      <div className={`${styles.track} ${size === 'sm' ? styles.trackSm : styles.trackMd}`}>
        <div
          className={styles.fill}
          style={{ width: `${pct}%`, background: color }}
        />
      </div>
    </div>
  );
};

export const BossHealthBar = ({ current, max, label = 'Boss HP' }) => {
  const safe = Math.max(0, current);
  const pct = max > 0 ? Math.min(100, Math.max(0, Math.round((safe / max) * 100))) : 0;
  return (
    <div className={styles.root}>
      <div className={styles.bossLabelRow}>
        <span>{label}</span>
        <strong className={`mono ${styles.bossValue}`}>
          {safe} / {max}
        </strong>
      </div>
      <div
        className="boss-health"
        role="progressbar"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={max}
        aria-valuenow={safe}
      >
        <div className="boss-health-fill" style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
};

export const HeroHealthBar = ({ current, max, label = 'Hero HP' }) => {
  const safe = Math.max(0, current);
  const pct = max > 0 ? Math.min(100, Math.max(0, Math.round((safe / max) * 100))) : 0;
  const color = pct <= 25 ? 'var(--yellow)' : 'var(--green)';
  return <ProgressBar value={safe} max={max} label={`${label} (${safe}/${max})`} color={color} />;
};
