import React from 'react';
import styles from './Badge.module.css';

export const Badge = ({
  tone = 'muted',
  icon,
  className = '',
  children,
}) => (
  <span className={`${styles.badge} ${styles[tone] || styles.muted} ${className}`.trim()}>
    {icon}
    {children}
  </span>
);
