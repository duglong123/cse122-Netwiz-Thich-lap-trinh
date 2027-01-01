import { evaluateRouteAccess } from '../../../../mpa/guard.logic.js';
import { defaultRouteForRole } from '../../../../mpa/routes.js';
import {
  findRegisteredAccount,
  findSeedUser,
  hashPassword,
  isEmail,
  isPhone,
} from './authAccounts.logic.js';

export function createLoginPageLogic({ store, query = {}, navigateTo }) {
  const redirectRoute = query.redirect ? String(query.redirect) : '';
  let errors = {};
  let authError = '';
  let isSubmitting = false;
  const listeners = new Set();

  function getTargetRoute(role) {
    if (redirectRoute) {
      const check = evaluateRouteAccess({ routeId: redirectRoute, currentRole: role });
      if (check.allowed) return redirectRoute;
    }
    return defaultRouteForRole(role);
  }

  function getViewModel() {
    return {
      errors,
      authError,
      isSubmitting,
      redirectRoute,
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
        if (authError) authError = '';
        if (field && errors[field]) {
          const next = { ...errors };
          delete next[field];
          errors = next;
        }
        notify();
      },
      async submitLogin({ account, password } = {}) {
        if (isSubmitting) return false;
        const acc = String(account ?? '').trim();
        const pwd = String(password ?? '');
        const nextErrors = {};

        if (!acc) {
          nextErrors.account = 'Vui lòng nhập email hoặc số điện thoại.';
        } else if (!isEmail(acc) && !isPhone(acc)) {
          nextErrors.account = 'Email hoặc số điện thoại không hợp lệ.';
        }

        if (!pwd) {
          nextErrors.password = 'Vui lòng nhập mật khẩu.';
        } else if (pwd.length < 6) {
          nextErrors.password = 'Mật khẩu phải có ít nhất 6 ký tự.';
        }

        if (Object.keys(nextErrors).length > 0) {
          errors = nextErrors;
          authError = '';
          notify();
          return false;
        }

        errors = {};
        authError = '';
        isSubmitting = true;
        notify();

        try {
          const registered = findRegisteredAccount(acc);
          if (registered) {
            const digest = await hashPassword(pwd);
            if (digest !== registered.passwordHash) {
              authError = 'Mật khẩu không chính xác cho tài khoản đã đăng ký.';
              isSubmitting = false;
              notify();
              return false;
            }
            store.registerDemoStudent(registered.name, registered.account);
            isSubmitting = false;
            navigateTo(getTargetRoute('student'));
            return true;
          }

          const seedUser = findSeedUser(store.state, acc);
          if (seedUser) {
            if (store.loginAs(seedUser.role, seedUser.id) === false) {
              isSubmitting = false;
              authError = 'Tài khoản không khả dụng.';
              notify();
              return false;
            }
            isSubmitting = false;
            navigateTo(getTargetRoute(seedUser.role));
            return true;
          }

          // Fallback demo sign-in when no backend auth exists.
          if (store.loginAs('student', store.state.demoStudent?.id) === false) {
            isSubmitting = false;
            authError = 'Tài khoản không khả dụng.';
            notify();
            return false;
          }
          isSubmitting = false;
          navigateTo(getTargetRoute('student'));
          return true;
        } catch {
          authError = 'Không thể xác thực lúc này. Vui lòng thử lại.';
          isSubmitting = false;
          notify();
          return false;
        }
      },
      quickLogin(role) {
        const { state } = store;
        const targetRole = ['student', 'lecturer', 'admin'].includes(role) ? role : 'student';
        const userId =
          targetRole === 'student'
            ? state.demoStudent?.id
            : targetRole === 'admin'
              ? state.demoAdmin?.id
              : state.lecturers?.[0]?.id;
        if (store.loginAs(targetRole, userId) === false) return false;
        navigateTo(getTargetRoute(targetRole));
      },
      forgotPassword() {
        store.addToast({
          type: 'info',
          title: 'Chức năng khôi phục mật khẩu đang hoàn thiện (Demo).',
        });
      },
      goRegister() {
        navigateTo('register');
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
