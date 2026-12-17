import React, { useState } from 'react';
import { Layers, Sparkles } from 'lucide-react';
import { useApp } from '../../../../src/store/AppContext';
import { Badge } from '../../../../src/components/ui/Badge/Badge';
import { Button } from '../../../../src/components/ui/Button/Button';
import { Eyebrow, Panel, PanelContent, PanelHeader, PanelTitle } from '../../../../src/components/ui/Panel/Panel';
import { TextLink } from '../../../../src/components/ui/TextLink/TextLink';
import './DraftPage.layout.css';

export const DraftPage = () => {
  const { state, currentUser, addToast } = useApp();
  const [clicks, setClicks] = useState(0);

  const handleTestToast = () => {
    const next = clicks + 1;
    setClicks(next);
    addToast({
      type: 'info',
      title: `DraftPage tương tác #${next}`,
      message: `Đang xem với vai trò ${state.role} (${currentUser?.name || 'Khách'}).`,
    });
  };

  return (
    <div className="draft-page">
      <div className="draft-page__hero">
        <div>
          <Eyebrow>Draft Workspace · Isolated Preview</Eyebrow>
          <h1 className="display-font draft-page__title">Trang nháp mẫu (DraftPage)</h1>
          <p className="draft-page__sub">
            Chỉnh sửa trực tiếp tại{' '}
            <code className="mono">Design/page-preview/draft/DraftPage/</code> để thiết kế trang mới
            mà không cần nối vào <code className="mono">src/app/router/PageRouter.jsx</code>.
          </p>
        </div>
        <div className="draft-page__badges">
          <Badge tone="yellow" icon={<Layers size={12} />}>
            Role: {state.role}
          </Badge>
          <Badge tone="blue">{state.courses?.length || 0} khóa học trong store</Badge>
        </div>
      </div>

      <div className="draft-page__grid">
        <Panel accent="yellow">
          <PanelHeader>
            <PanelTitle>1. Kiểm tra State &amp; Toast</PanelTitle>
          </PanelHeader>
          <PanelContent className="draft-page__stack">
            <p className="draft-page__text">
              Trang này dùng <code className="mono">AppProvider</code> thật nên đọc được{' '}
              <code className="mono">useApp()</code>, đổi vai trò, đổi Dark/Light và Calm Mode.
            </p>
            <div className="draft-page__actions">
              <Button variant="primary" size="sm" leftIcon={<Sparkles size={14} />} onClick={handleTestToast}>
                Thử Toast ({clicks})
              </Button>
            </div>
          </PanelContent>
        </Panel>

        <Panel accent="blue">
          <PanelHeader>
            <PanelTitle>2. Quy trình đưa vào ứng dụng</PanelTitle>
          </PanelHeader>
          <PanelContent className="draft-page__stack">
            <p className="draft-page__text">
              Khi hoàn thiện giao diện, di chuyển thư mục trang sang{' '}
              <code className="mono">src/features/&lt;role&gt;/pages/&lt;TenTrang&gt;/</code> và đăng ký{' '}
              <TextLink
                to="component-lab"
                href="../../component-lab/index.html"
                tone="blue"
                underline="always"
              >
                mở Component Lab
              </TextLink>{' '}
              nếu cần test primitive riêng.
            </p>
          </PanelContent>
        </Panel>
      </div>
    </div>
  );
};
