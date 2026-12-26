import { ArrowRight, Compass, FileText, GraduationCap, MessageSquarePlus, Play, ShieldAlert, Swords, User } from 'lucide-react';
import { CHAPTER_THEMES } from '../../../../constants/inspectorData';
import { useApp } from '../../../../store/AppContext';
import { Badge } from '../../../../components/ui/Badge/Badge';
import { Button } from '../../../../components/ui/Button/Button';
import { Eyebrow, Panel, PanelContent } from '../../../../components/ui/Panel/Panel';
import './LandingPage.layout.css';

const TICKER_ITEMS = [
  'Packet Switching',
  'Bandwidth & Delay',
  'Star & Spine-Leaf',
  'OSI 7 Layers',
  'MAC vs IP Routing',
  'TCP 3-Way Handshake',
  'IPv4 CIDR Subnetting',
  'CIA Triad & TLS',
  'Boss Battle Arena',
];

export const LandingPage = () => {
  const { state, navigate, loginAs } = useApp();
  const mainCourse = state.courses[0];
  const publicNotes = state.notes.filter((n) => n.visibility === 'public');

  return (
    <div className="landing-page">
      {/* Split Hero matching css-dc-academy.html */}
      <section className="landing-hero">
        <div className="landing-hero-grid">
          <div className="landing-hero-copy">
            <Eyebrow>NetWiz Universe × Superhero Academy</Eyebrow>
            <h1 className="display-font landing-hero-title">
              Mạng máy tính không chỉ{' '}
              <span className="outline-headline">là lý thuyết.</span>{' '}
              <span className="landing-hero-accent">Đó là sức mạnh.</span>
            </h1>
            <p className="landing-hero-desc">
              Bước vào học viện dành cho những người muốn{' '}
              <strong className="landing-hero-strong">làm chủ hạ tầng mạng như siêu anh hùng</strong>.
              Thực hành mô phỏng gói tin, sơ đồ mạng & OSI trong Network Lab, hoàn thành nhiệm vụ giữa chương và hạ 5 Boss bằng kiến thức thật.
            </p>
            <div className="landing-hero-actions">
              <Button size="lg" rightIcon={<ArrowRight className="landing-icon-sm" />} onClick={() => navigate('login')}>
                Bắt đầu nhiệm vụ
              </Button>
              <Button size="lg" variant="secondary" leftIcon={<Compass className="landing-icon-sm" />} onClick={() => navigate('discovery')}>
                Xem danh mục khóa học
              </Button>
              <Button size="lg" variant="outline" leftIcon={<Play className="landing-icon-sm" />} onClick={() => navigate('packet-preview')}>
                Xem mô phỏng mẫu
              </Button>
            </div>
            <div className="landing-hero-stats">
              <div className="landing-stat-item">
                <span className="landing-stat-badge mono">5</span>
                <div>
                  <strong className="landing-stat-title">Nhiệm vụ</strong>
                  <span className="landing-stat-sub">
                    Chương Computer Networking
                  </span>
                </div>
              </div>
              <div className="landing-stat-item">
                <span className="landing-stat-badge mono">1</span>
                <div>
                  <strong className="landing-stat-title">Hero Aegis-01</strong>
                  <span className="landing-stat-sub">
                    HP • Inventory • XP
                  </span>
                </div>
              </div>
              <div className="landing-stat-item">
                <span className="landing-stat-badge landing-stat-badge--danger mono">5</span>
                <div>
                  <strong className="landing-stat-title">Boss Chương</strong>
                  <span className="landing-stat-sub">
                    Giải thích & Đổi câu khi tái đấu
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Tilted Hero Poster */}
          <div className="landing-poster-col">
            <div className="landing-poster-wrap">
              <div className="hero-poster landing-poster-card">
                <div className="landing-poster-top">
                  <span>Sector 01 // NetWiz</span>
                  <span>CN-101 // V3</span>
                </div>

                <div className="landing-poster-center">
                  <div className="landing-poster-ring-outer">
                    <div className="landing-poster-ring-inner">
                      <img
                        src={state.hero.avatar}
                        alt={state.hero.name}
                        className="landing-poster-avatar poster-float"
                      />
                    </div>
                  </div>
                </div>

                <div className="landing-poster-footer">
                  <strong className="display-font landing-poster-name">
                    Sentinel Aegis-01
                  </strong>
                  <span className="landing-poster-sub">
                    OSI • TCP/IP • Cyber Defense
                  </span>
                </div>
              </div>

              <div className="code-float mono landing-float-chip landing-float-chip--left">
                <b className="landing-float-key">TCP [SYN] :443</b> → TTL=64 · 2.0ms
              </div>
              <div className="code-float mono landing-float-chip landing-float-chip--right">
                <b className="landing-float-key">OSI WIRE</b> MAC | IP | TCP | TLS
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Ticker strip */}
      <div className="ticker landing-ticker" aria-hidden="true">
        <div className="ticker-track">
          {[...TICKER_ITEMS, ...TICKER_ITEMS].map((item, i) => (
            <span key={i}>{item}</span>
          ))}
        </div>
      </div>

      {/* 5-Chapter Mission Map matching .mission-grid */}
      <section className="landing-section">
        <div className="landing-section-head">
          <div>
            <Eyebrow>Computer Networking // 5 Chương</Eyebrow>
            <h2 className="display-font landing-section-title">
              Chọn chương học.<br />Mở khóa sức mạnh.
            </h2>
          </div>
          <p className="landing-section-desc">
            Mỗi chương kết hợp bài giảng lý thuyết, mô phỏng mạng tương tác theo chuyên đề, nhiệm vụ giữa chương và trận chiến Boss cuối chương.
          </p>
        </div>

        <div className="grid-3">
          {mainCourse.chapters.map((ch) => {
            const theme = CHAPTER_THEMES[ch.id] ?? CHAPTER_THEMES['ch-1'];
            return (
              <button
                key={ch.id}
                type="button"
                onClick={() => loginAs('student', state.demoStudent.id)}
                className="mission-card landing-mission-card"
                style={{ '--hero': theme.color, '--hero-rgb': theme.rgb }}
              >
                <span
                  className="display-font landing-mission-num"
                  style={{ color: `rgba(${theme.rgb}, 0.14)` }}
                >
                  {theme.number}
                </span>

                <div className="landing-mission-body">
                  <span className="landing-mission-sector" style={{ color: theme.color }}>
                    {theme.sector}
                  </span>
                  <h3 className="display-font landing-mission-title">
                    {ch.title}
                  </h3>
                  <p className="landing-mission-summary">{ch.summary}</p>
                </div>

                <div className="landing-mission-foot">
                  <span className="landing-mission-boss">
                    Boss: {ch.boss.name}
                  </span>
                  <span className="landing-mission-arrow" style={{ color: theme.color }}>→</span>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Arsenal Quick Reference (3 columns matching .arsenal-grid) */}
      <section className="landing-arsenal">
        <div className="landing-section-head">
          <div>
            <Eyebrow>Sổ tay trước khi vào trận</Eyebrow>
            <h2 className="display-font landing-arsenal-title">
              Ba mảnh ghép mạng máy tính.
            </h2>
          </div>
          <p className="landing-section-desc">
            Tóm tắt nhanh các đơn vị PDU, công thức Subnetting và giao thức phòng thủ trước khi đối đầu 5 Boss.
          </p>
        </div>

        <div className="landing-grid-md-3">
          <div className="landing-arsenal-card">
            <span className="display-font landing-arsenal-num landing-arsenal-num--yellow">01</span>
            <h3 className="display-font landing-arsenal-card-title">7 Tầng OSI</h3>
            <div className="landing-arsenal-list">
              <div className="landing-arsenal-row"><code className="mono landing-code-yellow">L7 Application</code><span className="text-muted">HTTP, DNS, SMTP</span></div>
              <div className="landing-arsenal-row"><code className="mono landing-code-yellow">L4 Transport</code><span className="text-muted">Segment • TCP/UDP</span></div>
              <div className="landing-arsenal-row"><code className="mono landing-code-yellow">L3 Network</code><span className="text-muted">Packet • IP Router</span></div>
              <div className="landing-arsenal-row"><code className="mono landing-code-yellow">L2 Data Link</code><span className="text-muted">Frame • MAC Switch</span></div>
            </div>
          </div>

          <div className="landing-arsenal-card">
            <span className="display-font landing-arsenal-num landing-arsenal-num--blue">02</span>
            <h3 className="display-font landing-arsenal-card-title">TCP/IP & CIDR</h3>
            <div className="landing-arsenal-list">
              <div className="landing-arsenal-row"><code className="mono landing-code-blue">3-Way Handshake</code><span className="text-muted">SYN → SYN-ACK → ACK</span></div>
              <div className="landing-arsenal-row"><code className="mono landing-code-blue">Usable Hosts</code><span className="text-muted">2^(32 - prefix) - 2</span></div>
              <div className="landing-arsenal-row"><code className="mono landing-code-blue">/26 Mask</code><span className="text-muted">255.255.255.192 (62)</span></div>
              <div className="landing-arsenal-row"><code className="mono landing-code-blue">HTTPS / DNS</code><span className="text-muted">Port 443 / Port 53</span></div>
            </div>
          </div>

          <div className="landing-arsenal-card">
            <span className="display-font landing-arsenal-num landing-arsenal-num--green">03</span>
            <h3 className="display-font landing-arsenal-card-title">Security & CIA</h3>
            <div className="landing-arsenal-list">
              <div className="landing-arsenal-row"><code className="mono landing-code-green">Confidentiality</code><span className="text-muted">Mã hóa AES, TLS</span></div>
              <div className="landing-arsenal-row"><code className="mono landing-code-green">Integrity</code><span className="text-muted">HMAC, SHA-256</span></div>
              <div className="landing-arsenal-row"><code className="mono landing-code-green">Availability</code><span className="text-muted">Chống DDoS</span></div>
              <div className="landing-arsenal-row"><code className="mono landing-code-green">ARP Guard</code><span className="text-muted">DAI + DHCP Snooping</span></div>
            </div>
          </div>
        </div>
      </section>

      {/* Role Launch + Public Notes */}
      <section className="landing-grid-md-3">
        <Panel accent="var(--yellow)">
          <PanelContent className="landing-role-content">
            <Badge tone="yellow" icon={<User className="landing-icon-2xs" />}>Student</Badge>
            <h3 className="display-font landing-role-title">Học tập & Boss Arena</h3>
            <p className="landing-role-desc">1 Hero Aegis-01, mô phỏng mạng trực quan theo từng chương, Boss Battle & ghi chú riêng tư.</p>
            <Button className="landing-full-btn" size="sm" onClick={() => loginAs('student', state.demoStudent.id)}>Vào vai Sinh viên</Button>
          </PanelContent>
        </Panel>

        <Panel accent="var(--green)">
          <PanelContent className="landing-role-content">
            <Badge tone="green" icon={<GraduationCap className="landing-icon-2xs" />}>Lecturer</Badge>
            <h3 className="display-font landing-role-title">Lớp học & Đồng thuận</h3>
            <p className="landing-role-desc">Tạo lớp, ngân hàng câu hỏi tách rời, biểu quyết 100% đồng thuận và thống kê bảo mật ghi chú SV.</p>
            <Button className="landing-full-btn" size="sm" variant="success" onClick={() => loginAs('lecturer', state.lecturers[0].id)}>Vào vai Giảng viên</Button>
          </PanelContent>
        </Panel>

        <Panel accent="var(--blue)">
          <PanelContent className="landing-role-content">
            <Badge tone="blue" icon={<ShieldAlert className="landing-icon-2xs" />}>Admin</Badge>
            <h3 className="display-font landing-role-title">Giám sát & Kiểm duyệt</h3>
            <p className="landing-role-desc">Chỉ đọc kiến thức, gửi cảnh báo, khóa/mở khóa học liệu kèm lý do và lịch sử phiên bản.</p>
            <Button className="landing-full-btn" size="sm" variant="secondary" onClick={() => loginAs('admin', state.demoAdmin.id)}>Vào vai Admin</Button>
          </PanelContent>
        </Panel>
      </section>

      {publicNotes.length > 0 && (
        <Panel>
          <PanelContent className="landing-public-note">
            <div className="landing-public-note-info">
              <FileText className="landing-public-note-icon" />
              <div>
                <div className="landing-public-note-title">Ghi chú công khai từ cộng đồng</div>
                <div className="landing-public-note-sub">{publicNotes[0].title} — bởi {publicNotes[0].authorName}</div>
              </div>
            </div>
            <div className="landing-public-note-actions">
              <Button size="sm" variant="outline" onClick={() => navigate('shared-note', { noteId: publicNotes[0].id })}>
                Đọc ghi chú công khai
              </Button>
              <Button size="sm" variant="secondary" leftIcon={<MessageSquarePlus className="landing-icon-xs" />} onClick={() => navigate('topic-feedback')}>
                Góp ý chủ đề mạng
              </Button>
              <Button size="sm" variant="danger" leftIcon={<Swords className="landing-icon-xs" />} onClick={() => loginAs('student', state.demoStudent.id)}>
                Thử đánh Boss
              </Button>
            </div>
          </PanelContent>
        </Panel>
      )}
    </div>
  );
};
