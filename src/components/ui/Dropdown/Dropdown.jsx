import React, { useEffect, useRef, useState } from 'react';
import { ChevronDown } from 'lucide-react';
import styles from './Dropdown.module.css';

export const Dropdown = ({ trigger, items, align = 'right' }) => {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    if (!open) return;
    const onDocClick = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onDocClick);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onDocClick);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  return (
    <div ref={ref} className={styles.dropdown}>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        className={styles.trigger}
      >
        {trigger}
        <ChevronDown className={`${styles.chevron} ${open ? styles.chevronOpen : ''}`.trim()} />
      </button>
      {open && (
        <div
          className={`${styles.menu} ${align === 'right' ? styles.alignRight : styles.alignLeft}`}
        >
          {items.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                item.onClick();
                setOpen(false);
              }}
              className={`${styles.item} ${item.danger ? styles.itemDanger : ''}`.trim()}
            >
              {item.icon && <span className={styles.itemIcon}>{item.icon}</span>}
              <div className={styles.itemBody}>
                <div className={styles.itemLabel}>{item.label}</div>
                {item.description && <div className={styles.itemDesc}>{item.description}</div>}
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
};
