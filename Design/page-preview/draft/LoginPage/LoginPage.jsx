import React, { useState } from 'react';
import { ArrowLeft, LogIn, UserPlus } from 'lucide-react';
import { useApp } from '../../../../src/store/AppContext';
import { Button } from '../../../../src/components/ui/Button/Button';
import { Input } from '../../../../src/components/ui/FormControls/FormControls';
import { Eyebrow, Panel, PanelContent } from '../../../../src/components/ui/Panel/Panel';
import './LoginPage.layout.css';

const isEmail = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
const isPhone = (v) => /^[0-9+\-\s]{9,15}$/.test(v);

export const LoginPage = () => {
  const { state, navigate, loginAs, addToast } = useApp();
  const [account, setAccount] = useState('');
  const [password, setPassword] = useState('');
  const [accountError, setAccountError] = useState('');
  const [passwordError, setPasswordError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    let hasError = false;
    const acc = account.trim();

    if (!acc) {
      setAccountError('Vui lòng nhập email hoặc số điện thoại.');
      hasError = true;
    } else if (!isEmail(acc) && !isPhone(acc)) {
      setAccountError('Email hoặc số điện thoại không hợp lệ.');
      hasError = true;
    } else {
      setAccountError('');
    }

    if (!password) {
      setPasswordError('Vui lòng nhập mật khẩu.');
      hasError = true;
    } else if (password.length < 6) {
      setPasswordError('Mật khẩu phải có ít nhất 6 ký tự.');
      hasError = true;
    } else {
      setPasswordError('');
    }

    if (hasError) return;

    // Chưa có backend xác thực thật (PLANNED) — đăng nhập Demo bằng tài khoản Sinh viên.
    loginAs('student', state.demoStudent.id);
  };

  return (
    <div className="login-page">
      <Panel className="login-page__card">
        <PanelContent className="login-page__content">
          <header className="login-page__head">
            <Eyebrow>NetWiz Academy // Đăng nhập</Eyebrow>
            <h1 className="display-font login-page__title">Đăng nhập</h1>
            <p className="login-page__desc">
              Nhập email hoặc số điện thoại và mật khẩu để vào Học viện NetWiz.
            </p>
          </header>

          <form onSubmit={handleSubmit} className="login-page__form" noValidate>
            <Input
              label="Email hoặc số điện thoại"
              placeholder="you@netwiz.edu.vn"
              autoComplete="username"
              value={account}
              onChange={(e) => setAccount(e.target.value)}
              error={accountError}
            />
            <Input
              label="Mật khẩu"
              type="password"
              placeholder="••••••••"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              error={passwordError}
            />

            <div className="login-page__row">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() =>
                  addToast({ type: 'info', title: 'Chức năng khôi phục mật khẩu đang hoàn thiện (Demo).' })
                }
              >
                Quên mật khẩu?
              </Button>
            </div>

            <Button
              type="submit"
              className="login-page__submit"
              leftIcon={<LogIn className="login-page__icon-sm" />}
            >
              Đăng nhập
            </Button>
          </form>

          <footer className="login-page__foot">
            <span className="login-page__foot-text">Chưa có tài khoản?</span>
            <Button
              type="button"
              variant="outline"
              size="sm"
              leftIcon={<UserPlus className="login-page__icon-xs" />}
              onClick={() => navigate('register')}
            >
              Đăng ký
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              leftIcon={<ArrowLeft className="login-page__icon-xs" />}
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
