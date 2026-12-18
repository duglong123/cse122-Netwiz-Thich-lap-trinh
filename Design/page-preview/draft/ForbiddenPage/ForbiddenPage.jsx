import React from 'react';
import { ArrowLeft, Home, KeyRound, Lock, ShieldAlert } from 'lucide-react';
import { useApp } from '../../../../src/store/AppContext';
import { Badge } from '../../../../src/components/ui/Badge/Badge';
import { Button } from '../../../../src/components/ui/Button/Button';
import { Eyebrow, Panel, PanelContent } from '../../../../src/components/ui/Panel/Panel';
import './ForbiddenPage.layout.css';

const ROLE_LABELS = {
  guest: 'Khách (Guest)',
  student: 'Học viên (Student)',
  lecturer: 'Giảng viên (Lecturer)',
  admin: 'Quản trị viên (Admin)',
};

export const ForbiddenPage = () => {
  const { state, currentUser, navigate, setLoginModalOpen, addToast } = useApp();
  const activeRole = state?.role || 'guest';
  const roleLabel = ROLE_LABELS[activeRole] || activeRole;

  const handleGoBack = () => {
    if (typeof window !== 'undefined' && window.history.length > 1) {
      window.history.back();
      return;
    }
    navigate('landing');
  };

  const handleOpenLogin = () => {
    setLoginModalOpen(true);
    addToast({
      type: 'info',
      title: 'Mở đăng nhập / Đổi vai trò',
      message: `Vai trò hiện tại là ${roleLabel}. Hãy chọn tài khoản phù hợp để tiếp tục.`,
    });
  };

  return (
    <section className="err403-wrap" aria-labelledby="err403-title">
      <Panel className="err403-card" accent="var(--red-border)">
        <PanelContent className="err403-body">
          <div className="err403-top">
            <div className="err403-icon-box" aria-hidden="true">
              <Lock size={22} />
            </div>
            <div className="err403-badges">
              <Eyebrow color="var(--red-fg)">HTTP 403 // ACCESS DENIED</Eyebrow>
              <Badge tone="red" icon={<ShieldAlert size={12} />}>
                Firewall Policy
              </Badge>
            </div>
          </div>

          <div className="err403-copy">
            <h1 id="err403-title" className="display-font err403-title">
              Truy cập bị giới hạn bởi chính sách phân quyền
            </h1>
            <p className="err403-desc">
              Bạn đang truy cập với vai trò{' '}
              <strong className="err403-role-highlight">{roleLabel}</strong>
              {currentUser?.name ? ` (${currentUser.name})` : ''}. Tuyến đường này yêu cầu quyền hạn
              cao hơn (như Giảng viên / Quản trị viên) hoặc nằm trong phạm vi ghi chú riêng tư của
              tác giả khác.
            </p>
          </div>

          <div className="err403-diag mono" role="status" aria-label="Thông tin phân quyền">
            <span className="err403-diag-item">
              <span className="err403-diag-label">ACTIVE_ROLE</span>
              <span className="err403-diag-val">{activeRole}</span>
            </span>
            <span className="err403-diag-sep" aria-hidden="true">
              |
            </span>
            <span className="err403-diag-item">
              <span className="err403-diag-label">BOUNDARY</span>
              <span className="err403-diag-val">RBAC / Private Note</span>
            </span>
          </div>

          <div className="err403-actions">
            <Button variant="primary" size="md" leftIcon={<KeyRound size={15} />} onClick={handleOpenLogin}>
              Mở đăng nhập / Đổi vai trò
            </Button>
            <Button variant="secondary" size="md" leftIcon={<Home size={15} />} onClick={() => navigate('landing')}>
              Về trang chủ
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
