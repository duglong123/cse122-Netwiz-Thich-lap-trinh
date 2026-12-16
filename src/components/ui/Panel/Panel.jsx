import React from 'react';
import styles from './Panel.module.css';

export const Panel = ({ accent, className = '', style, children, ...rest }) => (
  <div
    className={`${styles.panel} ${className}`.trim()}
    style={accent ? { borderColor: accent, ...style } : style}
    {...rest}
  >
    {children}
  </div>
);

export const PanelHeader = ({ className = '', children, ...rest }) => (
  <div className={`${styles.panelHeader} ${className}`.trim()} {...rest}>
    {children}
  </div>
);

export const PanelTitle = ({ className = '', children, ...rest }) => (
  <h3 className={`${styles.panelTitle} ${className}`.trim()} {...rest}>
    {children}
  </h3>
);

export const PanelContent = ({ className = '', children, ...rest }) => (
  <div className={`${styles.panelContent} ${className}`.trim()} {...rest}>
    {children}
  </div>
);

export const Eyebrow = ({ children, color, className = '' }) => (
  <span className={`eyebrow ${className}`.trim()} style={color ? { color } : undefined}>
    {children}
  </span>
);
