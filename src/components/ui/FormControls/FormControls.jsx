import React from 'react';
import styles from './FormControls.module.css';

export const Input = ({ label, error, hint, className = '', ...rest }) => (
  <label className={styles.field}>
    {label && <span className={styles.label}>{label}</span>}
    <input
      className={`${styles.control} ${styles.input} ${error ? styles.controlError : ''} ${className}`.trim()}
      {...rest}
    />
    {error ? (
      <span className={styles.error}>{error}</span>
    ) : hint ? (
      <span className={styles.hint}>{hint}</span>
    ) : null}
  </label>
);

export const Textarea = ({ label, error, hint, className = '', ...rest }) => (
  <label className={styles.field}>
    {label && <span className={styles.label}>{label}</span>}
    <textarea
      className={`${styles.control} ${styles.textarea} ${error ? styles.controlError : ''} ${className}`.trim()}
      {...rest}
    />
    {error ? (
      <span className={styles.error}>{error}</span>
    ) : hint ? (
      <span className={styles.hint}>{hint}</span>
    ) : null}
  </label>
);

export const Select = ({ label, error, hint, className = '', children, ...rest }) => (
  <label className={styles.field}>
    {label && <span className={styles.label}>{label}</span>}
    <select
      className={`${styles.control} ${styles.select} ${error ? styles.controlError : ''} ${className}`.trim()}
      {...rest}
    >
      {children}
    </select>
    {error ? (
      <span className={styles.error}>{error}</span>
    ) : hint ? (
      <span className={styles.hint}>{hint}</span>
    ) : null}
  </label>
);
