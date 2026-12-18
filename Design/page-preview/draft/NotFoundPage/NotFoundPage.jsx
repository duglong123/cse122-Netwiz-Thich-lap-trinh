import React from 'react';
import { ArrowLeft, BookOpen, Compass, Home, Terminal } from 'lucide-react';
import { useApp } from '../../../../src/store/AppContext';
import { Badge } from '../../../../src/components/ui/Badge/Badge';
import { Button } from '../../../../src/components/ui/Button/Button';
import { Eyebrow, Panel, PanelContent } from '../../../../src/components/ui/Panel/Panel';
import './NotFoundPage.layout.css';

function getRequestedRoute(fallbackPage) {
  if (typeof window === 'undefined') {
    return `#/${fallbackPage || 'unknown'}`;
  }
  if (window.location.hash) {
    return window.location.hash;
  }
  const path = `${window.location.pathname}${window.location.search}`;
  return path || `#/${fallbackPage || 'unknown'}`;
}

export const NotFoundPage = () => {
  const { page, navigate } = useApp();
  const requestedRoute = getRequestedRoute(page);

  const handleGoBack = () => {
    if (typeof window !== 'undefined' && window.history.length > 1) {
      window.history.back();
      return;
    }
    navigate('landing');
  };

  return (
    <section className="err404-wrap" aria-labelledby="err404-title">
      <Panel className="err404-card" accent="var(--blue-border)">
        <PanelContent className="err404-body">
          <div className="err404-top">
            <div className="err404-icon-box" aria-hidden="true">
              <Compass size={22} />
            </div>
            <div className="err404-badges">
              <Eyebrow color="var(--blue-fg)">HTTP 404 // ROUTE UNREACHABLE</Eyebrow>
              <Badge tone="blue" icon={<Terminal size={12} />}>
                ICMP Destination Unreachable
              </Badge>
            </div>
          </div>

          <div className="err404-copy">
            <h1 id="err404-title" className="display-font err404-title">
              Không tìm thấy tuyến đường bạn đang mở
            </h1>
            <p className="err404-desc">
              Địa chỉ bạn vừa truy cập không tồn tại trong bảng định tuyến của NetWiz, có thể đã
              được di chuyển hoặc nhập sai đường dẫn. Bạn có thể quay về trang chủ hoặc khám phá
              danh mục khóa học bên dưới.
            </p>
          </div>

          <div className="err404-diag mono" role="status" aria-label="Thông tin định tuyến">
            <span className="err404-diag-tag">ICMP Destination Unreachable</span>
            <code className="err404-diag-route">{requestedRoute}</code>
          </div>

          <div className="err404-actions">
            <Button variant="primary" size="md" leftIcon={<Home size={15} />} onClick={() => navigate('landing')}>
              Về trang chủ
            </Button>
            <Button variant="secondary" size="md" leftIcon={<BookOpen size={15} />} onClick={() => navigate('discovery')}>
              Khám phá khóa học
            </Button>
            <Button variant="outline" size="md" leftIcon={<ArrowLeft size={15} />} onClick={handleGoBack}>
              Quay lại trang trước
            </Button>
          </div>
        </PanelContent>
      </Panel>
    </section>
  );
};
