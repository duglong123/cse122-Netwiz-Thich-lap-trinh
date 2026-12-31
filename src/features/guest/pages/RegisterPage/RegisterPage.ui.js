import { h, clearAndMount } from '../../../../utils/dom.js';
import { createIcon } from '../../../../components/ui/icons.ui.js';

export function mountRegisterPageUI(rootEl, actions) {
  const nameInput = h('input', {
    type: 'text',
    className: 'nw-input',
    placeholder: 'Nguyễn Văn A',
    autocomplete: 'name',
    onInput: () => actions.clearError('name'),
  });
  const nameError = h('span', { className: 'nw-field-error', hidden: true });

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
    autocomplete: 'new-password',
    onInput: () => actions.clearError('password'),
  });
  const passwordError = h('span', { className: 'nw-field-error', hidden: true });

  const confirmInput = h('input', {
    type: 'password',
    className: 'nw-input',
    placeholder: '••••••••',
    autocomplete: 'new-password',
    onInput: () => actions.clearError('confirm'),
  });
  const confirmError = h('span', { className: 'nw-field-error', hidden: true });

  const submitBtn = h(
    'button',
    { type: 'submit', className: 'nw-btn nw-btn-primary nw-btn-md register-page__submit' },
    [createIcon('UserPlus', { size: 16, className: 'register-page__icon-sm' }), 'Đăng ký'],
  );

  const form = h(
    'form',
    {
      className: 'register-page__form',
      novalidate: true,
      onSubmit: (e) => {
        e.preventDefault();
        void actions.submitRegister({
          name: nameInput.value,
          account: accountInput.value,
          password: passwordInput.value,
          confirm: confirmInput.value,
        });
      },
    },
    [
      h('label', { className: 'nw-field' }, [
        h('span', { className: 'nw-label' }, 'Họ và tên'),
        nameInput,
        nameError,
      ]),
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
      h('label', { className: 'nw-field' }, [
        h('span', { className: 'nw-label' }, 'Nhập lại mật khẩu'),
        confirmInput,
        confirmError,
      ]),
      submitBtn,
    ],
  );

  clearAndMount(
    rootEl,
    h('div', { className: 'register-page' }, [
      h('div', { className: 'nw-panel register-page__card' }, [
        h('div', { className: 'nw-panel-content register-page__content' }, [
          h('header', { className: 'register-page__head' }, [
            h('span', { className: 'eyebrow' }, 'NetWiz Academy // Đăng ký'),
            h('h1', { className: 'display-font register-page__title' }, 'Tạo tài khoản'),
            h(
              'p',
              { className: 'register-page__desc' },
              'Đăng ký tài khoản Tân binh để học theo chương, làm nhiệm vụ và đối đầu 5 Boss.',
            ),
          ]),
          form,
          h('footer', { className: 'register-page__foot' }, [
            h('span', { className: 'register-page__foot-text' }, [
              'Đã có tài khoản? ',
              h(
                'button',
                {
                  type: 'button',
                  className: 'nw-link nw-link-tone-blue nw-link-underline-hover',
                  onClick: actions.goLogin,
                },
                'Đăng nhập',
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
    setFieldError(nameInput, nameError, vm.errors.name);
    setFieldError(accountInput, accountError, vm.errors.account);
    setFieldError(passwordInput, passwordError, vm.errors.password);
    setFieldError(confirmInput, confirmError, vm.errors.confirm);
    submitBtn.disabled = vm.isSubmitting;
    submitBtn.classList.toggle('is-loading', vm.isSubmitting);
  }

  return {
    update,
    destroy: () => rootEl.replaceChildren(),
  };
}
