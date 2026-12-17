import React from 'react';
import { ExternalLink } from 'lucide-react';
import styles from './TextLink.module.css';

const UNSAFE_SCHEME_RE = /^(javascript|vbscript|data):/i;
const NAVIGABLE_TO_RE = /^(https?:\/\/|mailto:|tel:|#|\/)/i;
const EXTERNAL_URL_RE = /^https?:\/\//i;

/**
 * Strips leading whitespace/control characters and blocks dangerous URI schemes
 * (javascript:, vbscript:, data:). Returns null when the value is empty or unsafe.
 */
export const getSafeHref = (raw) => {
  if (typeof raw !== 'string') return null;

  const cleaned = raw.replace(/^[\s\u0000-\u001F\u007F]+/, '').trim();
  if (!cleaned) return null;

  // Strip all whitespace and control chars before scheme check to block obfuscated schemes (e.g. java\tscript:)
  const normalized = cleaned.replace(/[\s\u0000-\u001F\u007F]+/g, '');
  if (UNSAFE_SCHEME_RE.test(normalized)) {
    return null;
  }

  return cleaned;
};

const buildSafeRel = (rawRel, needsNoopener) => {
  const tokens = typeof rawRel === 'string' ? rawRel.split(/\s+/).filter(Boolean) : [];
  if (needsNoopener) {
    if (!tokens.includes('noopener')) tokens.push('noopener');
    if (!tokens.includes('noreferrer')) tokens.push('noreferrer');
  }
  return tokens.length > 0 ? tokens.join(' ') : undefined;
};

const toneClass = {
  blue: styles.toneBlue,
  yellow: styles.toneYellow,
  teal: styles.toneTeal,
  muted: styles.toneMuted,
  danger: styles.toneDanger,
  inherit: styles.toneInherit,
};

const underlineClass = {
  hover: styles.underlineHover,
  always: styles.underlineAlways,
  none: styles.underlineNone,
};

const sizeClass = {
  inherit: styles.sizeInherit,
  sm: styles.sizeSm,
  md: styles.sizeMd,
  lg: styles.sizeLg,
};

export const TextLink = ({
  href,
  to,
  onNavigate,
  onClick,
  external,
  showExternalIcon = true,
  tone = 'blue',
  underline = 'hover',
  size = 'inherit',
  disabled = false,
  leftIcon,
  rightIcon,
  target,
  rel,
  className = '',
  children,
  ...rest
}) => {
  const hasHrefProp = href !== undefined && href !== null;
  const safeToHref =
    !hasHrefProp && !onNavigate && typeof to === 'string'
      ? (() => {
          const candidate = getSafeHref(to);
          return candidate && NAVIGABLE_TO_RE.test(candidate) ? candidate : null;
        })()
      : null;

  const safeHref = hasHrefProp ? getSafeHref(href) : safeToHref;
  const isAnchor = Boolean(safeHref) || hasHrefProp;

  const isExternal =
    external !== undefined
      ? Boolean(external)
      : Boolean(safeHref && EXTERNAL_URL_RE.test(safeHref));

  const needsNoopener = isExternal || target === '_blank';
  const resolvedTarget = needsNoopener ? target || '_blank' : target;
  const resolvedRel = buildSafeRel(rel, needsNoopener);

  const classes = [
    styles.link,
    toneClass[tone] || toneClass.blue,
    underlineClass[underline] || underlineClass.hover,
    sizeClass[size] || sizeClass.inherit,
    disabled ? styles.disabled : '',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  const handleClick = (e) => {
    if (disabled) {
      e.preventDefault();
      return;
    }

    if (onNavigate && to !== undefined && to !== null && to !== '') {
      e.preventDefault();
      onNavigate(to, e);
    } else if (isAnchor && !safeHref) {
      e.preventDefault();
    }

    if (onClick) {
      onClick(e);
    }
  };

  const trailingIcon =
    rightIcon ||
    (isExternal && showExternalIcon ? (
      <ExternalLink size={13} aria-hidden="true" className={styles.extIcon} />
    ) : null);

  if (isAnchor) {
    return (
      <a
        {...rest}
        href={disabled || !safeHref ? undefined : safeHref}
        target={resolvedTarget}
        rel={resolvedRel}
        role={disabled ? 'link' : rest.role}
        tabIndex={disabled ? -1 : rest.tabIndex}
        aria-disabled={disabled ? 'true' : rest['aria-disabled']}
        className={classes}
        onClick={handleClick}
      >
        {leftIcon}
        <span>{children}</span>
        {trailingIcon}
      </a>
    );
  }

  return (
    <button
      {...rest}
      type="button"
      disabled={disabled}
      aria-disabled={disabled ? 'true' : rest['aria-disabled']}
      className={classes}
      onClick={handleClick}
    >
      {leftIcon}
      <span>{children}</span>
      {trailingIcon}
    </button>
  );
};
