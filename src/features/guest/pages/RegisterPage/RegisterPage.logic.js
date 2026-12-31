import {
  findRegisteredAccount,
  hashPassword,
  isEmail,
  isPhone,
  isSeedAccount,
  normalizeAccount,
  saveRegisteredAccount,
} from '../LoginPage/authAccounts.logic.js';

export function createRegisterPageLogic({ store, navigateTo }) {
  let errors = {};
  let isSubmitting = false;
  const listeners = new Set();

  function getViewModel() {
    return {
      errors,
      isSubmitting,
    };
  }

  function notify() {
    const vm = getViewModel();
    listeners.forEach((fn) => fn(vm));
  }

  return {
    getViewModel,
    subscribe(fn) {
      listeners.add(fn);
      fn(getViewModel());
      return () => listeners.delete(fn);
    },
    actions: {
      clearError(field) {
        if (!field || !errors[field]) return;
        const next = { ...errors };
        delete next[field];
        errors = next;
        notify();
      },
      async submitRegister({ name, account, password, confirm } = {}) {
        if (isSubmitting) return false;
        const cleanName = String(name ?? '').trim();
        const cleanAcc = String(account ?? '').trim();
        const pwd = String(password ?? '');
        const rep = String(confirm ?? '');
        const nextErrors = {};

        if (!cleanName) {
          nextErrors.name = 'Vui lòng nhập họ và tên.';
        }

        if (!cleanAcc) {
          nextErrors.account = 'Vui lòng nhập email hoặc số điện thoại.';
        } else if (!isEmail(cleanAcc) && !isPhone(cleanAcc)) {
          nextErrors.account = 'Email hoặc số điện thoại không hợp lệ.';
        } else if (findRegisteredAccount(cleanAcc) || isSeedAccount(store.state, cleanAcc)) {
          nextErrors.account = 'Tài khoản này đã tồn tại trong hệ thống.';
        }

        if (!pwd) {
          nextErrors.password = 'Vui lòng nhập mật khẩu.';
        } else if (pwd.length < 6) {
          nextErrors.password = 'Mật khẩu phải có ít nhất 6 ký tự.';
        }

        if (!rep) {
          nextErrors.confirm = 'Vui lòng nhập lại mật khẩu.';
        } else if (rep !== pwd) {
          nextErrors.confirm = 'Mật khẩu nhập lại không khớp.';
        }

        if (Object.keys(nextErrors).length > 0) {
          errors = nextErrors;
          notify();
          return false;
        }

        errors = {};
        isSubmitting = true;
        notify();

        try {
          const passwordHash = await hashPassword(pwd);
          saveRegisteredAccount({
            name: cleanName,
            account: normalizeAccount(cleanAcc),
            passwordHash,
            role: 'student',
            createdAt: new Date().toISOString(),
          });
          store.registerDemoStudent(cleanName, cleanAcc);
          isSubmitting = false;
          navigateTo('student-dashboard');
          return true;
        } catch {
          errors = { account: 'Không thể tạo tài khoản lúc này. Vui lòng thử lại.' };
          isSubmitting = false;
          notify();
          return false;
        }
      },
      goLogin() {
        navigateTo('login');
      },
      goHome() {
        navigateTo('landing');
      },
    },
    destroy() {
      listeners.clear();
    },
  };
}
