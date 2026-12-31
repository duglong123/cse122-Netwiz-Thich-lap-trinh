import { h, clearAndMount } from '../../../../utils/dom.js';
import { createIcon } from '../../../../components/ui/icons.ui.js';

function resolveAsset(path) {
  if (!path) return '';
  if (/^(https?:|data:|\/)/.test(path)) return path;
  const root = document.documentElement.dataset.root || '.';
  return root.replace(/\/$/, '') + '/' + path.replace(/^\.?\//, '');
}

function arsenalRow(code, desc, codeClass) {
  return h('div', { className: 'landing-arsenal-row' }, [
    h('code', { className: `mono ${codeClass}` }, code),
    h('span', { className: 'text-muted' }, desc),
  ]);
}

function roleCard({ badgeTone, iconName, badgeLabel, title, desc, btnVariant, btnLabel, onClick }) {
  return h('div', { className: 'nw-panel' }, [
    h('div', { className: 'nw-panel-content landing-role-content' }, [
      h('span', { className: `nw-badge nw-badge-${badgeTone}` }, [
        createIcon(iconName, { size: 12 }),
        badgeLabel,
      ]),
      h('h3', { className: 'display-font landing-role-title' }, title),
      h('p', { className: 'landing-role-desc' }, desc),
      h(
        'button',
        {
          type: 'button',
          className: `nw-btn nw-btn-${btnVariant} nw-btn-sm landing-full-btn`,
          onClick,
        },
        btnLabel,
      ),
    ]),
  ]);
}

export function mountLandingPageUI(rootEl, actions) {
  function update(vm) {
    const heroSection = h('section', { className: 'landing-hero' }, [
      h('div', { className: 'landing-hero-grid' }, [
        h('div', { className: 'landing-hero-copy' }, [
          h('span', { className: 'eyebrow' }, 'NetWiz Universe × Superhero Academy'),
          h('h1', { className: 'display-font landing-hero-title' }, [
            'Mạng máy tính không chỉ ',
            h('span', { className: 'outline-headline' }, 'là lý thuyết.'),
            ' ',
            h('span', { className: 'landing-hero-accent' }, 'Đó là sức mạnh.'),
          ]),
          h('p', { className: 'landing-hero-desc' }, [
            'Bước vào học viện dành cho những người muốn ',
            h('strong', { className: 'landing-hero-strong' }, 'làm chủ hạ tầng mạng như siêu anh hùng'),
            '. Thực hành mô phỏng gói tin, sơ đồ mạng & OSI trong Network Lab, hoàn thành nhiệm vụ giữa chương và hạ 5 Boss bằng kiến thức thật.',
          ]),
          h('div', { className: 'landing-hero-actions' }, [
            h(
              'button',
              {
                type: 'button',
                className: 'nw-btn nw-btn-primary nw-btn-lg',
                onClick: actions.startPrimary,
              },
              [vm.primaryLabel, createIcon('ArrowRight', { size: 16 })],
            ),
            h(
              'button',
              {
                type: 'button',
                className: 'nw-btn nw-btn-secondary nw-btn-lg',
                onClick: actions.openDiscovery,
              },
              [createIcon('Compass', { size: 16 }), 'Xem danh mục khóa học'],
            ),
            h(
              'button',
              {
                type: 'button',
                className: 'nw-btn nw-btn-outline nw-btn-lg',
                onClick: actions.openPacketPreview,
              },
              [createIcon('Play', { size: 16 }), 'Xem mô phỏng mẫu'],
            ),
          ]),
          h('div', { className: 'landing-hero-stats' }, [
            h('div', { className: 'landing-stat-item' }, [
              h('span', { className: 'landing-stat-badge mono' }, String(vm.chapterCount || 5)),
              h('div', {}, [
                h('strong', { className: 'landing-stat-title' }, 'Nhiệm vụ'),
                h('span', { className: 'landing-stat-sub' }, 'Chương Computer Networking'),
              ]),
            ]),
            h('div', { className: 'landing-stat-item' }, [
              h('span', { className: 'landing-stat-badge mono' }, '1'),
              h('div', {}, [
                h('strong', { className: 'landing-stat-title' }, `Hero ${vm.hero.name}`),
                h('span', { className: 'landing-stat-sub' }, 'HP • Inventory • XP'),
              ]),
            ]),
            h('div', { className: 'landing-stat-item' }, [
              h(
                'span',
                { className: 'landing-stat-badge landing-stat-badge--danger mono' },
                String(vm.chapterCount || 5),
              ),
              h('div', {}, [
                h('strong', { className: 'landing-stat-title' }, 'Boss Chương'),
                h('span', { className: 'landing-stat-sub' }, 'Giải thích & Đổi câu khi tái đấu'),
              ]),
            ]),
          ]),
        ]),
        h('div', { className: 'landing-poster-col' }, [
          h('div', { className: 'landing-poster-wrap' }, [
            h('div', { className: 'hero-poster landing-poster-card' }, [
              h('div', { className: 'landing-poster-top' }, [
                h('span', {}, 'Sector 01 // NetWiz'),
                h('span', {}, `${vm.courseCode} // V3`),
              ]),
              h('div', { className: 'landing-poster-center' }, [
                h('div', { className: 'landing-poster-ring-outer' }, [
                  h('div', { className: 'landing-poster-ring-inner' }, [
                    h('img', {
                      src: resolveAsset(vm.hero.avatar),
                      alt: vm.hero.name,
                      className: 'landing-poster-avatar poster-float',
                    }),
                  ]),
                ]),
              ]),
              h('div', { className: 'landing-poster-footer' }, [
                h('strong', { className: 'display-font landing-poster-name' }, `Sentinel ${vm.hero.name}`),
                h('span', { className: 'landing-poster-sub' }, 'OSI • TCP/IP • Cyber Defense'),
              ]),
            ]),
            h('div', { className: 'code-float mono landing-float-chip landing-float-chip--left' }, [
              h('b', { className: 'landing-float-key' }, 'TCP [SYN] :443'),
              ' → TTL=64 · 2.0ms',
            ]),
            h('div', { className: 'code-float mono landing-float-chip landing-float-chip--right' }, [
              h('b', { className: 'landing-float-key' }, 'OSI WIRE'),
              ' MAC | IP | TCP | TLS',
            ]),
          ]),
        ]),
      ]),
    ]);

    const tickerSection = h(
      'div',
      { className: 'ticker landing-ticker', 'aria-hidden': 'true' },
      h(
        'div',
        { className: 'ticker-track' },
        vm.tickerItems.map((item) => h('span', {}, item)),
      ),
    );

    const chaptersSection = h('section', { className: 'landing-section' }, [
      h('div', { className: 'landing-section-head' }, [
        h('div', {}, [
          h('span', { className: 'eyebrow' }, `Computer Networking // ${vm.chapterCount} Chương`),
          h('h2', { className: 'display-font landing-section-title' }, [
            'Chọn chương học.',
            h('br'),
            'Mở khóa sức mạnh.',
          ]),
        ]),
        h(
          'p',
          { className: 'landing-section-desc' },
          'Mỗi chương kết hợp bài giảng lý thuyết, mô phỏng mạng tương tác theo chuyên đề, nhiệm vụ giữa chương và trận chiến Boss cuối chương.',
        ),
      ]),
      h(
        'div',
        { className: 'grid-3' },
        vm.chapters.map((ch) =>
          h(
            'button',
            {
              type: 'button',
              className: 'mission-card landing-mission-card',
              style: { '--hero': ch.color, '--hero-rgb': ch.rgb },
              onClick: () => actions.openChapterAsStudent(ch.id),
            },
            [
              h(
                'span',
                {
                  className: 'display-font landing-mission-num',
                  style: { color: ch.color, opacity: '0.16' },
                },
                ch.number,
              ),
              h('div', { className: 'landing-mission-body' }, [
                h(
                  'span',
                  { className: 'landing-mission-sector', style: { color: ch.color } },
                  `${ch.sector} · ${ch.lessonCount} bài`,
                ),
                h('h3', { className: 'display-font landing-mission-title' }, ch.title),
                h('p', { className: 'landing-mission-summary' }, ch.summary),
              ]),
              h('div', { className: 'landing-mission-foot' }, [
                h('span', { className: 'landing-mission-boss' }, `Boss: ${ch.bossName}`),
                h('span', { className: 'landing-mission-arrow', style: { color: ch.color } }, '→'),
              ]),
            ],
          ),
        ),
      ),
    ]);

    const arsenalSection = h('section', { className: 'landing-arsenal' }, [
      h('div', { className: 'landing-section-head' }, [
        h('div', {}, [
          h('span', { className: 'eyebrow' }, 'Sổ tay trước khi vào trận'),
          h('h2', { className: 'display-font landing-arsenal-title' }, 'Ba mảnh ghép mạng máy tính.'),
        ]),
        h(
          'p',
          { className: 'landing-section-desc' },
          'Tóm tắt nhanh các đơn vị PDU, công thức Subnetting và giao thức phòng thủ trước khi đối đầu 5 Boss.',
        ),
      ]),
      h('div', { className: 'landing-grid-md-3' }, [
        h('div', { className: 'landing-arsenal-card' }, [
          h('span', { className: 'display-font landing-arsenal-num landing-arsenal-num--yellow' }, '01'),
          h('h3', { className: 'display-font landing-arsenal-card-title' }, '7 Tầng OSI'),
          h('div', { className: 'landing-arsenal-list' }, [
            arsenalRow('L7 Application', 'HTTP, DNS, SMTP', 'landing-code-yellow'),
            arsenalRow('L4 Transport', 'Segment • TCP/UDP', 'landing-code-yellow'),
            arsenalRow('L3 Network', 'Packet • IP Router', 'landing-code-yellow'),
            arsenalRow('L2 Data Link', 'Frame • MAC Switch', 'landing-code-yellow'),
          ]),
        ]),
        h('div', { className: 'landing-arsenal-card' }, [
          h('span', { className: 'display-font landing-arsenal-num landing-arsenal-num--blue' }, '02'),
          h('h3', { className: 'display-font landing-arsenal-card-title' }, 'TCP/IP & CIDR'),
          h('div', { className: 'landing-arsenal-list' }, [
            arsenalRow('3-Way Handshake', 'SYN → SYN-ACK → ACK', 'landing-code-blue'),
            arsenalRow('Usable Hosts', '2^(32 - prefix) - 2', 'landing-code-blue'),
            arsenalRow('/26 Mask', '255.255.255.192 (62)', 'landing-code-blue'),
            arsenalRow('HTTPS / DNS', 'Port 443 / Port 53', 'landing-code-blue'),
          ]),
        ]),
        h('div', { className: 'landing-arsenal-card' }, [
          h('span', { className: 'display-font landing-arsenal-num landing-arsenal-num--green' }, '03'),
          h('h3', { className: 'display-font landing-arsenal-card-title' }, 'Security & CIA'),
          h('div', { className: 'landing-arsenal-list' }, [
            arsenalRow('Confidentiality', 'Mã hóa AES, TLS', 'landing-code-green'),
            arsenalRow('Integrity', 'HMAC, SHA-256', 'landing-code-green'),
            arsenalRow('Availability', 'Chống DDoS', 'landing-code-green'),
            arsenalRow('ARP Guard', 'DAI + DHCP Snooping', 'landing-code-green'),
          ]),
        ]),
      ]),
    ]);

    const rolesSection = h('section', { className: 'landing-grid-md-3' }, [
      roleCard({
        badgeTone: 'yellow',
        iconName: 'User',
        badgeLabel: 'Student',
        title: 'Học tập & Boss Arena',
        desc: `1 Hero ${vm.hero.name}, mô phỏng mạng trực quan theo từng chương, Boss Battle & ghi chú riêng tư.`,
        btnVariant: 'primary',
        btnLabel: 'Vào vai Sinh viên',
        onClick: () => actions.enterAsRole('student', vm.studentId),
      }),
      roleCard({
        badgeTone: 'green',
        iconName: 'GraduationCap',
        badgeLabel: 'Lecturer',
        title: 'Lớp học & Đồng thuận',
        desc: 'Tạo lớp, ngân hàng câu hỏi tách rời, biểu quyết 100% đồng thuận và thống kê bảo mật ghi chú SV.',
        btnVariant: 'success',
        btnLabel: 'Vào vai Giảng viên',
        onClick: () => actions.enterAsRole('lecturer', vm.lecturerId),
      }),
      roleCard({
        badgeTone: 'blue',
        iconName: 'ShieldAlert',
        badgeLabel: 'Admin',
        title: 'Giám sát & Kiểm duyệt',
        desc: 'Chỉ đọc kiến thức, gửi cảnh báo, khóa/mở khóa học liệu kèm lý do và lịch sử phiên bản.',
        btnVariant: 'secondary',
        btnLabel: 'Vào vai Admin',
        onClick: () => actions.enterAsRole('admin', vm.adminId),
      }),
    ]);

    const publicNotePanel = vm.featuredPublicNote
      ? h('div', { className: 'nw-panel' }, [
          h('div', { className: 'nw-panel-content landing-public-note' }, [
            h('div', { className: 'landing-public-note-info' }, [
              createIcon('FileText', { size: 20, className: 'landing-public-note-icon' }),
              h('div', {}, [
                h('div', { className: 'landing-public-note-title' }, 'Ghi chú công khai từ cộng đồng'),
                h(
                  'div',
                  { className: 'landing-public-note-sub' },
                  `${vm.featuredPublicNote.title} — bởi ${vm.featuredPublicNote.authorName}`,
                ),
              ]),
            ]),
            h('div', { className: 'landing-public-note-actions' }, [
              h(
                'button',
                {
                  type: 'button',
                  className: 'nw-btn nw-btn-outline nw-btn-sm',
                  onClick: () => actions.openSharedNote(vm.featuredPublicNote.id),
                },
                'Đọc ghi chú công khai',
              ),
              h(
                'button',
                {
                  type: 'button',
                  className: 'nw-btn nw-btn-secondary nw-btn-sm',
                  onClick: actions.openTopicFeedback,
                },
                [createIcon('MessageSquarePlus', { size: 14 }), 'Góp ý chủ đề mạng'],
              ),
              h(
                'button',
                {
                  type: 'button',
                  className: 'nw-btn nw-btn-danger nw-btn-sm',
                  onClick: () => actions.enterAsRole('student', vm.studentId),
                },
                [createIcon('Swords', { size: 14 }), 'Thử đánh Boss'],
              ),
            ]),
          ]),
        ])
      : null;

    clearAndMount(
      rootEl,
      h('div', { className: 'landing-page' }, [
        heroSection,
        tickerSection,
        chaptersSection,
        arsenalSection,
        rolesSection,
        publicNotePanel,
      ]),
    );
  }

  return {
    update,
    destroy: () => rootEl.replaceChildren(),
  };
}
