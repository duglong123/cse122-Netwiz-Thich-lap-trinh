import React from 'react';
import styles from './Tabs.module.css';

export const Tabs = ({ tabs, activeTab, onChange, className = '' }) => (
  <div className={`${styles.tabs} ${className}`.trim()}>
    {tabs.map((tab) => {
      const isActive = tab.id === activeTab;
      return (
        <button
          key={tab.id}
          type="button"
          onClick={() => onChange(tab.id)}
          className={`${styles.tab} ${isActive ? styles.tabActive : ''}`.trim()}
        >
          {tab.icon}
          <span>{tab.label}</span>
          {tab.badge !== undefined && (
            <span className={`mono ${styles.badge} ${isActive ? styles.badgeActive : ''}`.trim()}>
              {tab.badge}
            </span>
          )}
        </button>
      );
    })}
  </div>
);
