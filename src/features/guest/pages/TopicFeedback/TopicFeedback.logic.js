const TOPICS_STORAGE_KEY = 'netwiz_guest_topic_feedback_v1';
const VOTES_STORAGE_KEY = 'netwiz_guest_topic_votes_v1';

export const TOPIC_CATEGORIES = [
  'Tô pô mạng',
  'Luồng gói tin',
  'Giao thức & Cổng',
  'Subnet & IP',
  'Bảo mật mạng',
];

export const TOPIC_PRIORITIES = ['Cơ bản', 'Cần thiết', 'Nâng cao'];

export const TOPIC_STATUS_FILTERS = ['Tất cả', 'Đang xem xét', 'Đã lên kế hoạch', 'Đã bổ sung'];

const STATUS_TONE = {
  'Đang xem xét': 'yellow',
  'Đã lên kế hoạch': 'blue',
  'Đã bổ sung': 'green',
};

const PRIORITY_TONE = {
  'Cơ bản': 'muted',
  'Cần thiết': 'blue',
  'Nâng cao': 'yellow',
};

const SEEDED_TOPICS = [
  {
    id: 'seed-1',
    title: 'Mô phỏng bắt tay 3 bước TCP (3-Way Handshake)',
    category: 'Luồng gói tin',
    priority: 'Cơ bản',
    status: 'Đã bổ sung',
    description:
      'Muốn xem trực quan từng gói SYN, SYN-ACK, ACK di chuyển giữa Client và Server kèm số thứ tự Seq/Ack.',
    author: 'Minh Anh (Sinh viên CNTT)',
    createdAt: '2026-12-10T09:15:00Z',
    votes: 24,
  },
  {
    id: 'seed-2',
    title: 'Chia Subnet IPv4 với VLSM trực quan',
    category: 'Subnet & IP',
    priority: 'Cần thiết',
    status: 'Đã lên kế hoạch',
    description:
      'Cần công cụ từng bước chia một dải mạng /24 thành nhiều phòng ban có số host khác nhau như 60, 25, 10 máy.',
    author: 'Hoàng Nam',
    createdAt: '2026-12-11T14:20:00Z',
    votes: 19,
  },
  {
    id: 'seed-3',
    title: 'So sánh Switch và Hub trong miền xung đột (Collision Domain)',
    category: 'Tô pô mạng',
    priority: 'Cơ bản',
    status: 'Đã bổ sung',
    description:
      'Minh họa khi 2 máy gửi dữ liệu đồng thời qua Hub bị đụng độ gói tin, còn qua Switch thì đi song song.',
    author: 'Lan Phương',
    createdAt: '2026-12-12T10:05:00Z',
    votes: 17,
  },
  {
    id: 'seed-4',
    title: 'Cấu hình VLAN Trunking (802.1Q) giữa hai Switch',
    category: 'Tô pô mạng',
    priority: 'Nâng cao',
    status: 'Đang xem xét',
    description:
      'Mong có bài thực hành gắn thẻ VLAN ID cho frame khi đi qua cổng Trunk nối giữa 2 tầng.',
    author: 'Quốc Bảo',
    createdAt: '2026-12-14T16:40:00Z',
    votes: 14,
  },
  {
    id: 'seed-5',
    title: 'Phân tích gói tin DNS & HTTP qua từng tầng OSI',
    category: 'Giao thức & Cổng',
    priority: 'Cần thiết',
    status: 'Đã lên kế hoạch',
    description:
      'Theo dõi quá trình đóng gói (Encapsulation) từ tên miền đến IP rồi mở cổng 80/443 khi truy cập web.',
    author: 'Thanh Thảo',
    createdAt: '2026-12-15T08:30:00Z',
    votes: 12,
  },
  {
    id: 'seed-6',
    title: 'Cơ chế ARP Spoofing và cách Switch Port Security ngăn chặn',
    category: 'Bảo mật mạng',
    priority: 'Nâng cao',
    status: 'Đang xem xét',
    description:
      'Giải thích cách kẻ tấn công giả mạo bảng ARP trong mạng LAN và cách giới hạn địa chỉ MAC trên cổng Switch.',
    author: 'Đức Huy',
    createdAt: '2026-12-16T19:10:00Z',
    votes: 9,
  },
];

function readJson(key, fallback) {
  try {
    const raw = globalThis.localStorage?.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : fallback;
  } catch {
    return fallback;
  }
}

function writeJson(key, value) {
  try {
    globalThis.localStorage?.setItem(key, JSON.stringify(value));
  } catch {
    /* ignore storage quota errors */
  }
}

function formatDate(iso) {
  try {
    return new Date(iso).toLocaleDateString('vi-VN', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    });
  } catch {
    return '';
  }
}

export function validateFeedbackForm(draft = {}) {
  const errors = {};
  const title = String(draft.title ?? '').trim();
  const description = String(draft.description ?? '').trim();
  const category = String(draft.category ?? TOPIC_CATEGORIES[0]);
  const priority = String(draft.priority ?? TOPIC_PRIORITIES[1]);

  if (!title) {
    errors.title = 'Vui lòng nhập tiêu đề chủ đề bạn muốn đề xuất.';
  } else if (title.length < 6) {
    errors.title = 'Tiêu đề cần ít nhất 6 ký tự để mô tả rõ nội dung.';
  }

  if (!TOPIC_CATEGORIES.includes(category)) {
    errors.category = 'Danh mục kiến thức không hợp lệ.';
  }

  if (!TOPIC_PRIORITIES.includes(priority)) {
    errors.priority = 'Mức độ ưu tiên không hợp lệ.';
  }

  if (!description) {
    errors.description = 'Vui lòng mô tả chi tiết nhu cầu học tập hoặc ví dụ bạn mong muốn.';
  } else if (description.length < 16) {
    errors.description = 'Mô tả chi tiết cần ít nhất 16 ký tự.';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
    clean: {
      title,
      description,
      category,
      priority,
      author: String(draft.author ?? '').trim() || 'Khách học tập',
    },
  };
}

export function createTopicFeedbackLogic({ store }) {
  const storedTopics = readJson(TOPICS_STORAGE_KEY, []);
  let topics = storedTopics.length > 0 ? storedTopics : SEEDED_TOPICS.map((t) => ({ ...t }));
  let votedIds = readJson(VOTES_STORAGE_KEY, []);
  let searchQuery = '';
  let categoryFilter = 'Tất cả';
  let statusFilter = 'Tất cả';
  let formErrors = {};
  let submittedTitle = '';
  let formResetSeq = 0;
  const listeners = new Set();

  function getViewModel() {
    const q = searchQuery.trim().toLowerCase();
    const filtered = topics
      .filter((item) => {
        if (categoryFilter !== 'Tất cả' && item.category !== categoryFilter) return false;
        if (statusFilter !== 'Tất cả' && item.status !== statusFilter) return false;
        if (q) {
          const hay = `${item.title} ${item.description} ${item.author}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      })
      .map((item) => ({
        ...item,
        statusTone: STATUS_TONE[item.status] || 'muted',
        priorityTone: PRIORITY_TONE[item.priority] || 'muted',
        dateLabel: formatDate(item.createdAt),
        isVoted: votedIds.includes(item.id),
      }));

    return {
      categories: TOPIC_CATEGORIES,
      priorities: TOPIC_PRIORITIES,
      statusFilters: TOPIC_STATUS_FILTERS,
      searchQuery,
      categoryFilter,
      statusFilter,
      formErrors,
      submittedTitle,
      formResetSeq,
      topics: filtered,
      totalCount: topics.length,
      isEmpty: filtered.length === 0,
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
      submitFeedback(draft) {
        const res = validateFeedbackForm(draft);
        if (!res.valid) {
          formErrors = res.errors;
          notify();
          return false;
        }
        const newTopic = {
          id: `topic-${Date.now()}`,
          title: res.clean.title,
          category: res.clean.category,
          priority: res.clean.priority,
          status: 'Đang xem xét',
          description: res.clean.description,
          author: res.clean.author,
          createdAt: new Date().toISOString(),
          votes: 1,
        };
        topics = [newTopic, ...topics];
        votedIds = [...votedIds, newTopic.id];
        writeJson(TOPICS_STORAGE_KEY, topics);
        writeJson(VOTES_STORAGE_KEY, votedIds);
        formErrors = {};
        submittedTitle = newTopic.title;
        formResetSeq += 1;
        store.addToast({ type: 'success', title: 'Đã ghi nhận đề xuất chủ đề mới của bạn.' });
        notify();
        return true;
      },
      clearFieldError(field) {
        if (!formErrors[field]) return;
        const next = { ...formErrors };
        delete next[field];
        formErrors = next;
        notify();
      },
      dismissBanner() {
        submittedTitle = '';
        notify();
      },
      toggleVote(topicId) {
        const hasVoted = votedIds.includes(topicId);
        votedIds = hasVoted ? votedIds.filter((id) => id !== topicId) : [...votedIds, topicId];
        topics = topics.map((item) =>
          item.id !== topicId
            ? item
            : { ...item, votes: Math.max(0, (item.votes ?? 0) + (hasVoted ? -1 : 1)) },
        );
        writeJson(TOPICS_STORAGE_KEY, topics);
        writeJson(VOTES_STORAGE_KEY, votedIds);
        notify();
      },
      setSearchQuery(val) {
        searchQuery = String(val ?? '');
        notify();
      },
      setCategoryFilter(val) {
        categoryFilter = String(val ?? 'Tất cả');
        notify();
      },
      setStatusFilter(val) {
        statusFilter = String(val ?? 'Tất cả');
        notify();
      },
      clearFilters() {
        searchQuery = '';
        categoryFilter = 'Tất cả';
        statusFilter = 'Tất cả';
        notify();
      },
    },
    destroy() {
      listeners.clear();
    },
  };
}
