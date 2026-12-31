export function createNotFoundPageLogic({ navigateTo }) {
  const getViewModel = () => ({
    message:
      'Không tìm thấy trang bạn yêu cầu. Hãy kiểm tra đường dẫn hoặc quay về trang chủ để tiếp tục.',
  });
  return {
    getViewModel,
    subscribe(fn) {
      fn(getViewModel());
      return () => {};
    },
    actions: { home: () => navigateTo('landing') },
  };
}
