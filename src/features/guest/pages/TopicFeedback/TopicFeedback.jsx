import React, { useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  MessageSquarePlus,
  Send,
  ThumbsUp,
  X,
} from 'lucide-react';
import { useApp } from '../../../../store/AppContext';
import { Badge } from '../../../../components/ui/Badge/Badge';
import { Button } from '../../../../components/ui/Button/Button';
import {
  Eyebrow,
  Panel,
  PanelContent,
  PanelHeader,
  PanelTitle,
} from '../../../../components/ui/Panel/Panel';
import { Input, Select, Textarea } from '../../../../components/ui/FormControls/FormControls';
import { EmptyState } from '../../../../components/ui/DataFeedback/DataFeedback';
import './TopicFeedback.layout.css';

const TOPICS_STORAGE_KEY = 'netwiz_guest_topic_feedback_v1';
const VOTES_STORAGE_KEY = 'netwiz_guest_topic_votes_v1';

const CATEGORIES = [
  'Tô pô mạng',
  'Luồng gói tin',
  'Giao thức & Cổng',
  'Subnet & IP',
  'Bảo mật mạng',
];

const PRIORITIES = ['Cơ bản', 'Cần thiết', 'Nâng cao'];

const STATUS_FILTERS = ['Tất cả', 'Đang xem xét', 'Đã lên kế hoạch', 'Đã bổ sung'];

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

const readStoredTopics = () => {
  try {
    const raw = window.localStorage.getItem(TOPICS_STORAGE_KEY);
    if (!raw) return SEEDED_TOPICS;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : SEEDED_TOPICS;
  } catch {
    return SEEDED_TOPICS;
  }
};

const readStoredVotes = () => {
  try {
    const raw = window.localStorage.getItem(VOTES_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

const formatDate = (iso) => {
  try {
    return new Date(iso).toLocaleDateString('vi-VN', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    });
  } catch {
    return '';
  }
};

export const TopicFeedback = () => {
  const { addToast } = useApp();

  const [topics, setTopics] = useState(() => readStoredTopics());
  const [votedIds, setVotedIds] = useState(() => readStoredVotes());

  // Form state
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState(CATEGORIES[0]);
  const [priority, setPriority] = useState(PRIORITIES[1]);
  const [description, setDescription] = useState('');
  const [author, setAuthor] = useState('');
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedTitle, setSubmittedTitle] = useState('');

  // Filter state
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('Tất cả');
  const [statusFilter, setStatusFilter] = useState('Tất cả');

  useEffect(() => {
    try {
      window.localStorage.setItem(TOPICS_STORAGE_KEY, JSON.stringify(topics));
    } catch {
      // Ignore storage quota errors
    }
  }, [topics]);

  useEffect(() => {
    try {
      window.localStorage.setItem(VOTES_STORAGE_KEY, JSON.stringify(votedIds));
    } catch {
      // Ignore storage quota errors
    }
  }, [votedIds]);

  const validateForm = () => {
    const nextErrors = {};
    const cleanTitle = title.trim();
    const cleanDesc = description.trim();

    if (!cleanTitle) {
      nextErrors.title = 'Vui lòng nhập tiêu đề chủ đề bạn muốn đề xuất.';
    } else if (cleanTitle.length < 6) {
      nextErrors.title = 'Tiêu đề cần ít nhất 6 ký tự để mô tả rõ nội dung.';
    }

    if (!cleanDesc) {
      nextErrors.description = 'Vui lòng mô tả chi tiết nhu cầu học tập hoặc ví dụ bạn mong muốn.';
    } else if (cleanDesc.length < 16) {
      nextErrors.description = 'Mô tả chi tiết cần ít nhất 16 ký tự.';
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (isSubmitting) return;
    if (!validateForm()) return;

    setIsSubmitting(true);
    const cleanTitle = title.trim();
    const cleanDesc = description.trim();
    const cleanAuthor = author.trim() || 'Khách học tập';

    const newTopic = {
      id: `topic-${Date.now()}`,
      title: cleanTitle,
      category,
      priority,
      status: 'Đang xem xét',
      description: cleanDesc,
      author: cleanAuthor,
      createdAt: new Date().toISOString(),
      votes: 1,
    };

    setTopics((prev) => [newTopic, ...prev]);
    setVotedIds((prev) => [...prev, newTopic.id]);
    setSubmittedTitle(cleanTitle);

    setTitle('');
    setDescription('');
    setAuthor('');
    setErrors({});
    setIsSubmitting(false);

    addToast({
      type: 'success',
      message: 'Đã ghi nhận đề xuất chủ đề mới của bạn.',
    });
  };

  const handleToggleVote = (topicId) => {
    const hasVoted = votedIds.includes(topicId);
    setVotedIds((prev) =>
      hasVoted ? prev.filter((id) => id !== topicId) : [...prev, topicId],
    );
    setTopics((prev) =>
      prev.map((item) => {
        if (item.id !== topicId) return item;
        const nextVotes = Math.max(0, (item.votes ?? 0) + (hasVoted ? -1 : 1));
        return { ...item, votes: nextVotes };
      }),
    );
  };

  const filteredTopics = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return topics.filter((item) => {
      if (categoryFilter !== 'Tất cả' && item.category !== categoryFilter) {
        return false;
      }
      if (statusFilter !== 'Tất cả' && item.status !== statusFilter) {
        return false;
      }
      if (q) {
        const haystack = `${item.title} ${item.description} ${item.author}`.toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });
  }, [categoryFilter, searchQuery, statusFilter, topics]);

  const handleClearFilters = () => {
    setSearchQuery('');
    setCategoryFilter('Tất cả');
    setStatusFilter('Tất cả');
  };

  return (
    <section className="gtf-page" aria-label="Đề xuất chủ đề học mạng máy tính">
      <header className="gtf-header">
        <Eyebrow color="var(--blue-fg)">Cộng đồng học tập NetWiz</Eyebrow>
        <h1 className="display-font gtf-title">Đề xuất chủ đề &amp; Nhu cầu học tập</h1>
        <p className="gtf-subtitle">
          Gửi ý tưởng về bài mô phỏng hoặc chủ đề mạng máy tính bạn muốn NetWiz bổ sung. Bạn cũng có
          thể bình chọn cho các đề xuất từ cộng đồng để đội ngũ ưu tiên phát triển.
        </p>
      </header>

      <div className="gtf-layout">
        <div className="gtf-form-col">
          <Panel accent="var(--yellow)" className="gtf-reading-panel">
            <PanelHeader>
              <PanelTitle>Gửi đề xuất chủ đề mới</PanelTitle>
            </PanelHeader>
            <PanelContent>
              <p className="gtf-form-intro">
                Mô tả rõ tình huống hoặc giao thức bạn đang gặp khó khăn sẽ giúp bài mô phỏng sát với
                nhu cầu thực tế hơn.
              </p>

              {submittedTitle && (
                <div className="gtf-success-banner" role="status">
                  <div className="gtf-success-content">
                    <CheckCircle2 size={18} className="gtf-success-icon" />
                    <span>
                      Đã tiếp nhận đề xuất <strong>&ldquo;{submittedTitle}&rdquo;</strong> và thêm
                      vào bảng cộng đồng.
                    </span>
                  </div>
                  <button
                    type="button"
                    className="gtf-success-close"
                    aria-label="Đóng thông báo"
                    onClick={() => setSubmittedTitle('')}
                  >
                    <X size={15} />
                  </button>
                </div>
              )}

              <form className="gtf-form" onSubmit={handleSubmit} noValidate>
                <Input
                  label="Tiêu đề chủ đề"
                  placeholder="Ví dụ: Mô phỏng định tuyến tĩnh RIP giữa 2 Router"
                  value={title}
                  onChange={(e) => {
                    setTitle(e.target.value);
                    if (errors.title) setErrors((prev) => ({ ...prev, title: undefined }));
                  }}
                  error={errors.title}
                  required
                />

                <div className="gtf-form-row">
                  <Select
                    label="Nhóm kiến thức"
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                  >
                    {CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </Select>

                  <Select
                    label="Mức độ ưu tiên"
                    value={priority}
                    onChange={(e) => setPriority(e.target.value)}
                  >
                    {PRIORITIES.map((pri) => (
                      <option key={pri} value={pri}>
                        {pri}
                      </option>
                    ))}
                  </Select>
                </div>

                <Textarea
                  label="Mô tả chi tiết nhu cầu học"
                  placeholder="Bạn muốn trực quan hóa bước nào, thiết bị nào, hoặc câu hỏi nào cần giải đáp?"
                  rows={4}
                  value={description}
                  onChange={(e) => {
                    setDescription(e.target.value);
                    if (errors.description) {
                      setErrors((prev) => ({ ...prev, description: undefined }));
                    }
                  }}
                  error={errors.description}
                  required
                />

                <Input
                  label="Tên hiển thị (tùy chọn)"
                  placeholder="Để trống sẽ hiển thị là Khách học tập"
                  value={author}
                  onChange={(e) => setAuthor(e.target.value)}
                />

                <Button
                  type="submit"
                  variant="primary"
                  size="md"
                  loading={isSubmitting}
                  disabled={isSubmitting}
                  leftIcon={<Send size={15} />}
                >
                  Gửi đề xuất chủ đề
                </Button>
              </form>
            </PanelContent>
          </Panel>
        </div>

        <div className="gtf-list-col">
          <div className="gtf-filters">
            <div className="gtf-filter-controls">
              <Input
                label="Tìm kiếm đề xuất"
                placeholder="Tìm theo tên chủ đề, từ khóa, người gửi..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
              <Select
                label="Lọc nhóm kiến thức"
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
              >
                <option value="Tất cả">Tất cả nhóm</option>
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </Select>
            </div>

            <div className="gtf-status-pills" role="group" aria-label="Lọc theo trạng thái xử lý">
              {STATUS_FILTERS.map((st) => (
                <button
                  key={st}
                  type="button"
                  className={`gtf-pill ${statusFilter === st ? 'gtf-pill--active' : ''}`}
                  onClick={() => setStatusFilter(st)}
                >
                  {st}
                </button>
              ))}
            </div>

            <p className="gtf-count-line">
              Đang hiển thị <strong>{filteredTopics.length}</strong> / {topics.length} đề xuất
            </p>
          </div>

          {filteredTopics.length === 0 ? (
            <EmptyState
              icon={<MessageSquarePlus size={26} />}
              title="Không tìm thấy đề xuất phù hợp"
              description="Thử thay đổi từ khóa tìm kiếm hoặc đặt lại bộ lọc để xem toàn bộ đề xuất từ cộng đồng."
              action={
                <Button variant="outline" size="sm" onClick={handleClearFilters}>
                  Xóa bộ lọc
                </Button>
              }
            />
          ) : (
            <div className="gtf-cards">
              {filteredTopics.map((item) => {
                const isVoted = votedIds.includes(item.id);
                return (
                  <article key={item.id} className="gtf-card">
                    <div className="gtf-card-head">
                      <div className="gtf-card-badges">
                        <Badge tone="muted">{item.category}</Badge>
                        <Badge tone={PRIORITY_TONE[item.priority] || 'muted'}>
                          {item.priority}
                        </Badge>
                      </div>
                      <Badge tone={STATUS_TONE[item.status] || 'muted'}>{item.status}</Badge>
                    </div>

                    <h2 className="gtf-card-title">{item.title}</h2>
                    <p className="gtf-card-desc">{item.description}</p>

                    <div className="gtf-card-footer">
                      <span className="gtf-card-author">
                        Gửi bởi <strong>{item.author}</strong> • {formatDate(item.createdAt)}
                      </span>
                      <button
                        type="button"
                        className={`gtf-upvote-btn ${isVoted ? 'gtf-upvote-btn--voted' : ''}`}
                        onClick={() => handleToggleVote(item.id)}
                        aria-pressed={isVoted}
                      >
                        <ThumbsUp size={14} />
                        <span>Ủng hộ ({item.votes ?? 0})</span>
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
