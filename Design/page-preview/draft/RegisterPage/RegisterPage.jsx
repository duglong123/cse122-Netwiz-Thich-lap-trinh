import React, { useState } from 'react';
import { ArrowLeft, LogIn, UserPlus } from 'lucide-react';
import { useApp } from '../../../../src/store/AppContext';
import { Button } from '../../../../src/components/ui/Button/Button';
import { Input } from '../../../../src/components/ui/FormControls/FormControls';
import { Eyebrow, Panel, PanelContent } from '../../../../src/components/ui/Panel/Panel';
import './RegisterPage.layout.css';

const isEmail = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
const isPhone = (v) => /^[0-9+\-\s]{9,15}$/.test(v);

export const RegisterPage = () => {
  const { navigate, registerDemoStudent } = useApp();
  const [name, setName] = useState('');
  const [account, setAccount] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [errors, setErrors] = useState({});

  const handleSubmit = (e) => {
    e.preventDefault();
    const next = {};
    const acc = account.trim();

    if (!name.trim()) next.name = 'Vui lòng nhập họ và tên.';
    if (!acc) next.account = 'Vui lòng nhập email hoặc số điện thoại.';
    else if (!isEmail(acc) && !isPhone(acc)) next.account = 'Email hoặc số điện thoại không hợp lệ.';
    if (!password) next.password = 'Vui lòng nhập mật khẩu.';
    else if (password.length < 6) next.password = 'Mật khẩu phải có ít nhất 6 ký tự.';
    if (!confirm) next.confirm = 'Vui lòng nhập lại mật khẩu.';
    else if (confirm !== password) next.confirm = 'Mật khẩu nhập lại không khớp.';

    setErrors(next);
    if (Object.keys(next).length > 0) return;

    registerDemoStudent(name, acc);
  };

  return (
    <div className="register-page">
      <Panel className="register-page__card">
        <PanelContent className="register-page__content">
          <header className="register-page__head">
            <Eyebrow>NetWiz Academy // Đăng ký</Eyebrow>
            <h1 className="display-font register-page__title">Tạo tài khoản</h1>
            <p className="register-page__desc">
              Đăng ký tài khoản Tân binh để học theo chương, làm nhiệm vụ và đối đầu 5 Boss.
            </p>
          </header>

          <form onSubmit={handleSubmit} className="register-page__form" noValidate>
            <Input
              label="Họ và tên"
              placeholder="Nguyễn Văn A"
              autoComplete="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              error={errors.name}
            />
            <Input
              label="Email hoặc số điện thoại"
              placeholder="you@netwiz.edu.vn"
              autoComplete="username"
              value={account}
              onChange={(e) => setAccount(e.target.value)}
              error={errors.account}
            />
            <Input
              label="Mật khẩu"
              type="password"
              placeholder="••••••••"
              autoComplete="new-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              error={errors.password}
            />
            <Input
              label="Nhập lại mật khẩu"
              type="password"
              placeholder="••••••••"
              autoComplete="new-password"
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              error={errors.confirm}
            />

            <Button
              type="submit"
              className="register-page__submit"
              leftIcon={<UserPlus className="register-page__icon-sm" />}
            >
              Đăng ký
            </Button>
          </form>

          <footer className="register-page__foot">
            <span className="register-page__foot-text">Đã có tài khoản?</span>
            <Button
              type="button"
              variant="outline"
              size="sm"
              leftIcon={<LogIn className="register-page__icon-xs" />}
              onClick={() => navigate('login')}
            >
              Đăng nhập
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              leftIcon={<ArrowLeft className="register-page__icon-xs" />}
              onClick={() => navigate('landing')}
            >
              Trang chủ
            </Button>
          </footer>
        </PanelContent>
      </Panel>
    </div>
  );
};
