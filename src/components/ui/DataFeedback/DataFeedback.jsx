import React from 'react';
import { AlertCircle, CheckCircle2, Info, Loader2, X } from 'lucide-react';
import styles from './DataFeedback.module.css';

export function DataTable({
  columns,
  data,
  keyExtractor,
  emptyState,
  onRowClick,
}) {
  if (data.length === 0 && emptyState) return <>{emptyState}</>;
  return (
    <div className={styles.tableWrap}>
      <table className={styles.table}>
        <thead>
          <tr className={styles.theadRow}>
            {columns.map((col) => (
              <th
                key={col.key}
                className={`${styles.th} ${col.className ?? ''}`.trim()}
              >
                {col.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className={styles.tbody}>
          {data.map((row) => (
            <tr
              key={keyExtractor(row)}
              onClick={onRowClick ? () => onRowClick(row) : undefined}
              className={`${styles.tr} ${onRowClick ? styles.trClickable : ''}`.trim()}
            >
              {columns.map((col) => (
                <td key={col.key} className={`${styles.td} ${col.className ?? ''}`.trim()}>
                  {col.render(row)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export const EmptyState = ({ icon, title, description, action }) => (
  <div className={styles.empty}>
    <div className={styles.emptyIcon}>{icon}</div>
    <h4 className={`display-font ${styles.emptyTitle}`}>{title}</h4>
    <p className={styles.emptyDesc}>{description}</p>
    {action && <div className={styles.emptyAction}>{action}</div>}
  </div>
);

export const LoadingState = ({ label = 'Đang tải dữ liệu...' }) => (
  <div className={styles.loading}>
    <Loader2 className={styles.loadingIcon} />
    <span>{label}</span>
  </div>
);

export const ToastContainer = ({ toasts, onDismiss }) => {
  if (toasts.length === 0) return null;

  const toneClass = {
    info: styles.toastInfo,
    success: styles.toastSuccess,
    warning: styles.toastWarning,
    error: styles.toastError,
  };

  const icons = {
    info: <Info className={`${styles.toastIcon} ${styles.toastIconInfo}`} />,
    success: <CheckCircle2 className={styles.toastIcon} />,
    warning: <AlertCircle className={styles.toastIcon} />,
    error: <AlertCircle className={styles.toastIcon} />,
  };

  return (
    <div className={styles.toastContainer}>
      {toasts.map((t) => (
        <div
          key={t.id}
          className={`${styles.toast} ${toneClass[t.type] || styles.toastInfo}`}
        >
          {icons[t.type]}
          <div className={styles.toastBody}>
            <div className={styles.toastTitle}>{t.title}</div>
            {t.message && <div className={styles.toastMsg}>{t.message}</div>}
          </div>
          <button
            type="button"
            onClick={() => onDismiss(t.id)}
            aria-label="Đóng"
            className={styles.toastClose}
          >
            <X className={styles.toastCloseIcon} />
          </button>
        </div>
      ))}
    </div>
  );
};
