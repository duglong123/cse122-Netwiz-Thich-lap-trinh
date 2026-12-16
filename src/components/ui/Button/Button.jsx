import React from 'react';
import { Loader2 } from 'lucide-react';
import styles from './Button.module.css';

const variantClass = {
  primary: 'btn-comic-primary',
  secondary: styles.secondary,
  outline: styles.outline,
  ghost: styles.ghost,
  danger: styles.danger,
  success: styles.success,
};

export const Button = ({
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled,
  leftIcon,
  rightIcon,
  className = '',
  children,
  type = 'button',
  ...rest
}) => (
  <button
    type={type}
    disabled={disabled || loading}
    className={`${styles.button} ${variantClass[variant] || variantClass.primary} ${styles[size] || styles.md} ${className}`.trim()}
    {...rest}
  >
    {loading ? <Loader2 className={styles.spinner} /> : leftIcon}
    <span>{children}</span>
    {!loading && rightIcon}
  </button>
);
