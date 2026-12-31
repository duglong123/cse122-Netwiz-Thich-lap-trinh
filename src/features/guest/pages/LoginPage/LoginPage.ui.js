import { h, clearAndMount } from '../../../../utils/dom.js';
import { createIcon } from '../../../../components/ui/icons.ui.js';

export function mountLoginPageUI(rootEl, actions) {
  const alertSlot = h('div', { className: 'login-page__alert', role: 'alert', hidden: true });

  const accountInput = h('input', {
    type: 'text',
    className: 'nw-input',
    placeholder: 'you@netwiz.edu.vn',
    autocomplete: 'username',
    onInput: () => actions.clearError('account'),
  });
  const accountError = h('span', { className: 'nw-field-error', hidden: true });

  const passwordInput = h('input', {
    type: 'password',
    className: 'nw-input',
    placeholder: '••••••••',
    autocomplete: 'current-password',
    onInput: () => actions.clearError('password'),
  });
  const passwordError = h('span', { className: 'nw-field-error', hidden: true });

  const submitBtn = h(
    'button',
    { type: 'submit', className: 'nw-btn nw-btn-primary nw-btn-md login-page__submit' },
    [createIcon('LogIn', { size: 16, className: 'login-page__icon-sm' }), 'Đăng nhập'],
  );

  const form = h(
    'form',
    {
      className: 'login-page__form',
      novalidate: true,
      onSubmit: (e) => {
        e.preventDefault();
        void actions.submitLogin({
          account: accountInput.value,
          password: passwordInput.value,
        });
      },
    },
    [
      alertSlot,
      h('label', { className: 'nw-field' }, [
        h('span', { className: 'nw-label' }, 'Email hoặc số điện thoại'),
        accountInput,
        accountError,
      ]),
      h('label', { className: 'nw-field' }, [
        h('span', { className: 'nw-label' }, 'Mật khẩu'),
        passwordInput,
        passwordError,
      ]),
      h('div', { className: 'login-page__row' }, [
        h(
          'button',
          {
            type: 'button',
            className: 'nw-link nw-link-tone-blue nw-link-size-sm nw-link-underline-hover',
            onClick: actions.forgotPassword,
          },
          'Quên mật khẩu?',
        ),
      ]),
      submitBtn,
    ],
  );

  clearAndMount(
    rootEl,
    h('div', { className: 'login-page' }, [
      h('div', { className: 'nw-panel login-page__card' }, [
        h('div', { className: 'nw-panel-content login-page__content' }, [
          h('header', { className: 'login-page__head' }, [
            h('span', { className: 'eyebrow' }, 'NetWiz Academy // Đăng nhập'),
            h('h1', { className: 'display-font login-page__title' }, 'Đăng nhập'),
            h(
              'p',
              { className: 'login-page__desc' },
              'Nhập email hoặc số điện thoại và mật khẩu để vào Học viện NetWiz.',
            ),
          ]),
          form,
          h('div', { className: 'login-page__demo' }, [
            h('span', { className: 'login-page__demo-label' }, 'Vào nhanh tài khoản Demo'),
            h('div', { className: 'login-page__demo-grid' }, [
              h(
                'button',
                {
                  type: 'button',
                  className: 'nw-btn nw-btn-outline nw-btn-sm',
                  onClick: () => actions.quickLogin('student'),
                },
                'Sinh viên',
              ),
              h(
                'button',
                {
                  type: 'button',
                  className: 'nw-btn nw-btn-success nw-btn-sm',
                  onClick: () => actions.quickLogin('lecturer'),
                },
                'Giảng viên',
              ),
              h(
                'button',
                {
                  type: 'button',
                  className: 'nw-btn nw-btn-secondary nw-btn-sm',
                  onClick: () => actions.quickLogin('admin'),
                },
                'Quản trị viên',
              ),
            ]),
          ]),
          h('footer', { className: 'login-page__foot' }, [
            h('span', { className: 'login-page__foot-text' }, [
              'Chưa có tài khoản? ',
              h(
                'button',
                {
                  type: 'button',
                  className: 'nw-link nw-link-tone-blue nw-link-underline-hover',
                  onClick: actions.goRegister,
                },
                'Đăng ký',
              ),
            ]),
            h(
              'button',
              {
                type: 'button',
                className: 'nw-link nw-link-tone-muted nw-link-underline-hover',
                onClick: actions.goHome,
              },
              'Trang chủ',
            ),
          ]),
        ]),
      ]),
    ]),
  );

  function setFieldError(inputEl, errorEl, msg) {
    inputEl.classList.toggle('is-invalid', Boolean(msg));
    errorEl.hidden = !msg;
    errorEl.textContent = msg || '';
  }

  function update(vm) {
    alertSlot.hidden = !vm.authError;
    alertSlot.textContent = vm.authError || '';
    setFieldError(accountInput, accountError, vm.errors.account);
    setFieldError(passwordInput, passwordError, vm.errors.password);
    submitBtn.disabled = vm.isSubmitting;
    submitBtn.classList.toggle('is-loading', vm.isSubmitting);
  }

  return {
    update,
    destroy: () => rootEl.replaceChildren(),
  };
}
