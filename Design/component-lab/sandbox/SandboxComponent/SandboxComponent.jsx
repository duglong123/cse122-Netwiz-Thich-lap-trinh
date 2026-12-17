import React, { useState } from 'react';
import { Cpu, Sparkles } from 'lucide-react';
import { Badge } from '../../../../src/components/ui/Badge/Badge';
import { Button } from '../../../../src/components/ui/Button/Button';
import styles from './SandboxComponent.module.css';

/**
 * Component mẫu trong Sandbox để bạn thử nghiệm và phát triển nhanh.
 * Khi hoàn thiện, bạn có thể chuyển cặp file SandboxComponent.jsx + .module.css
 * sang `src/components/ui/<TenComponent>/` (nhớ cập nhật lại đường dẫn import).
 */
export const SandboxComponent = ({
  title = 'Packet Inspector Card (Sandbox)',
  status = 'ready',
  onAction,
}) => {
  const [pings, setPings] = useState(0);

  const handlePing = () => {
    const next = pings + 1;
    setPings(next);
    if (onAction) onAction(`Sandbox ping #${next}`);
  };

  return (
    <div className={styles.card}>
      <div className={styles.head}>
        <div className={styles.titleRow}>
          <Cpu className={styles.icon} />
          <h4 className={`display-font ${styles.title}`}>{title}</h4>
        </div>
        <Badge tone={status === 'ready' ? 'green' : 'yellow'}>
          {status === 'ready' ? 'Ready' : 'Draft'}
        </Badge>
      </div>

      <p className={styles.desc}>
        Đây là vùng phát triển component mới tách biệt hoàn toàn khỏi luồng ứng dụng chính.
<<<<<<< HEAD:Design/component-lab/sandbox/SandboxComponent/SandboxComponent.jsx
        Mọi chỉnh sửa tại <code className="mono">Design/component-lab/sandbox/SandboxComponent/</code> sẽ tự cập nhật qua Vite HMR.
=======
        Mọi chỉnh sửa tại <code className="mono">Design/component-lab/sandbox/</code> sẽ tự cập nhật qua Vite HMR.
>>>>>>> dev:Design/component-lab/sandbox/SandboxComponent.jsx
      </p>

      <div className={styles.footer}>
        <span className={`mono ${styles.counter}`}>Pings: {pings}</span>
        <Button
          variant="primary"
          size="sm"
          leftIcon={<Sparkles size={14} />}
          onClick={handlePing}
        >
          Thử tương tác
        </Button>
      </div>
    </div>
  );
};
