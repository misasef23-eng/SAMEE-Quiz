import { CONFIG } from './config.js';
import { getUserRole, setUserRole } from './api.js';
import { initPWA } from './pwa.js';

const INFO_CONTENT = {
  guide: {
    title: 'Hướng dẫn sử dụng SAMEE Quiz',
    html: `
      <p><strong>1. Dành cho Học sinh:</strong></p>
      <ul>
        <li>Chọn vai trò <strong>Học sinh</strong> ở lần truy cập đầu tiên (có thể đổi lại bất cứ lúc nào).</li>
        <li>Nhập đúng <strong>Mã số học sinh</strong> được giáo viên cấp (ví dụ: <code>387420489</code>) — hệ thống tự ghi nhớ cho các lần sau.</li>
        <li>Chọn Khối lớp và Môn học rồi bấm <strong>Làm bài →</strong> để làm bài và xem giải thích chi tiết.</li>
        <li>Khi cần gửi điểm cho giáo viên, bấm <strong>Chia sẻ kết quả</strong> (hỗ trợ gửi thẳng qua Zalo, Messenger, AirDrop trên iPhone) hoặc <strong>Tải (.json)</strong>.</li>
      </ul>
      <p><strong>2. Dành cho Giáo viên:</strong></p>
      <ul>
        <li>Chọn vai trò <strong>Giáo viên</strong> để mở thêm mục <strong>Tạo đề</strong> và quyền quản lý tại mục <strong>Kết quả</strong>.</li>
        <li>Tại <strong>Tạo đề</strong>: dán nhanh cả đề hoặc nhập từng câu kèm xem trước công thức KaTeX, sau đó tải 2 file JSON (file đề + <code>index.json</code>) thả vào repo.</li>
        <li>Tại <strong>Kết quả</strong>: bấm <strong>Nhập dữ liệu HS</strong> để gộp nhiều file cùng lúc (tự lọc trùng), ghi <strong>Nhận xét của giáo viên</strong> rồi bấm <strong>Xuất PDF</strong> gửi phụ huynh.</li>
      </ul>
    `
  },
  roadmap: {
    title: 'Lộ trình nâng cấp SAMEE Quiz',
    html: `
      <ul>
        <li><strong>Hiện tại:</strong> Phân quyền Học sinh / Giáo viên, kho đề theo Khối 12/11 → Môn Toán/Hóa/Sinh → Chương, chia sẻ nhanh trên iPhone, xem chi tiết bài làm và xuất báo cáo PDF A4.</li>
        <li><strong>Sắp tới:</strong> Bổ sung dạng câu hỏi <em>Đúng / Sai</em> nhiều ý và <em>Trả lời ngắn</em> theo cấu trúc đề thi mới.</li>
        <li><strong>Mở rộng:</strong> Đồng bộ trực tuyến tự động khi quy mô lớp học mở rộng.</li>
      </ul>
    `
  },
  privacy: {
    title: 'Chính sách bảo mật',
    html: `
      <p><strong>SAMEE Quiz</strong> tôn trọng quyền riêng tư của học sinh và giáo viên:</p>
      <ul>
        <li>Kết quả bài làm được lưu trực tiếp trên thiết bị của người dùng để theo dõi tiến độ thuận tiện.</li>
        <li>Hệ thống không thu thập dữ liệu ngầm, không hiển thị quảng cáo và không chia sẻ thông tin với bên thứ ba.</li>
        <li>Học sinh chủ động chia sẻ file kết quả cho giáo viên khi có yêu cầu tổng kết định kỳ.</li>
      </ul>
    `
  },
  terms: {
    title: 'Điều khoản & Quy chuẩn làm bài',
    html: `
      <ul>
        <li>Học sinh sử dụng đúng Mã số học sinh cá nhân để việc thống kê tiến độ tuần/tháng được chính xác.</li>
        <li>Nội dung đề kiểm tra và lời giải thuộc bản quyền biên soạn của giáo viên phụ trách lớp học, chỉ dùng cho mục đích học tập nội bộ.</li>
        <li>Khuyến nghị không xóa dữ liệu trình duyệt trước khi đã chia sẻ kết quả gửi giáo viên.</li>
      </ul>
    `
  }
};

function updateRoleBadge(role) {
  const effectiveRole = role || 'student';
  document.body.dataset.role = effectiveRole;
  const pill = document.getElementById('role-switch-btn');
  if (pill) {
    pill.textContent = effectiveRole === 'teacher' ? 'Giáo viên ▾' : 'Học sinh ▾';
    pill.title = 'Bấm để đổi vai trò Học sinh / Giáo viên';
  }
}

export function openRoleModal(allowClose = true) {
  const modal = document.getElementById('role-modal');
  const closeBtn = document.getElementById('role-modal-close');
  if (!modal) return;

  const currentRole = getUserRole();
  modal.dataset.allowClose = allowClose ? 'true' : 'false';
  if (closeBtn) closeBtn.classList.toggle('hidden', !allowClose);

  modal.querySelectorAll('.role-card').forEach((card) => {
    card.classList.toggle('selected', card.dataset.roleOption === currentRole);
  });

  modal.classList.remove('hidden');
}

export function initLayout(activePage = 'quiz') {
  const headerMount = document.getElementById('site-header');
  const footerMount = document.getElementById('site-footer');

  if (headerMount) {
    headerMount.innerHTML = `
      <header class="site-header no-print">
        <div class="header-inner">
          <a href="./index.html" class="brand-link" aria-label="SAMEE Quiz Trang chủ">
            <img src="./assets/samee-quiz-logo.png" alt="SAMEE Quiz" class="brand-logo" />
          </a>

          <nav class="main-nav" aria-label="Điều hướng chính">
            <a href="./index.html" class="nav-link ${activePage === 'quiz' ? 'active' : ''}">Làm bài</a>
            <a href="./dashboard.html" class="nav-link ${activePage === 'dashboard' ? 'active' : ''}">Kết quả</a>
            <a href="./editor.html" class="nav-link teacher-only ${activePage === 'editor' ? 'active' : ''}">Tạo đề</a>
            <button type="button" class="nav-link nav-btn" data-info="guide">Hướng dẫn</button>
            <button type="button" id="pwa-install-btn" class="install-btn hidden">Cài ứng dụng</button>
            <button type="button" id="role-switch-btn" class="role-pill-btn">Học sinh ▾</button>
          </nav>
        </div>
      </header>
    `;
  }

  if (footerMount) {
    const year = new Date().getFullYear();
    footerMount.innerHTML = `
      <footer class="site-footer no-print">
        <div class="footer-inner">
          <div class="footer-grid">
            <div class="footer-brand-col">
              <div class="footer-brand-name">${CONFIG.APP_NAME}</div>
              <p class="footer-tagline">Học tập hiệu quả qua từng buổi học.</p>
              <p class="footer-desc">
                Hệ thống kiểm tra ngắn sau mỗi buổi học theo Khối lớp, Môn học và Chương — giúp học sinh củng cố kiến thức vững chắc và theo dõi tiến bộ rõ ràng.
              </p>
            </div>

            <div class="footer-col">
              <h4>Khám phá</h4>
              <ul>
                <li><a href="./index.html">Kho đề kiểm tra</a></li>
                <li><a href="./dashboard.html">Kết quả học tập</a></li>
                <li class="teacher-only"><a href="./editor.html">Tạo đề kiểm tra</a></li>
                <li><button type="button" class="footer-link-btn" data-info="guide">Hướng dẫn sử dụng</button></li>
                <li><button type="button" class="footer-link-btn" id="footer-role-btn">Đổi vai trò (HS / GV)</button></li>
                <li><button type="button" class="footer-link-btn" id="footer-install-btn">Cài như một ứng dụng</button></li>
                <li><button type="button" class="footer-link-btn" data-info="roadmap">Lộ trình cập nhật</button></li>
              </ul>
            </div>

            <div class="footer-col">
              <h4>Chính sách</h4>
              <ul>
                <li><button type="button" class="footer-link-btn" data-info="privacy">Chính sách bảo mật</button></li>
                <li><button type="button" class="footer-link-btn" data-info="terms">Điều khoản sử dụng</button></li>
                <li><button type="button" class="footer-link-btn" data-info="terms">Quy chuẩn làm bài</button></li>
              </ul>
            </div>

            <div class="footer-col">
              <h4>Thông tin & Liên hệ</h4>
              <ul class="footer-info-list">
                <li><strong>Phụ trách:</strong> ${CONFIG.CONTACT.teacher}</li>
                <li><strong>Kênh hỗ trợ:</strong> ${CONFIG.CONTACT.channel}</li>
                <li><strong>Email:</strong> ${CONFIG.CONTACT.email}</li>
                <li><strong>Khu vực:</strong> ${CONFIG.CONTACT.location}</li>
              </ul>
            </div>
          </div>

          <div class="footer-bottom">
            <span>© ${year} ${CONFIG.APP_NAME}. Bảo lưu mọi quyền.</span>
            <span>Học tốt mỗi ngày • Đồng hành cùng học sinh</span>
          </div>
        </div>
      </footer>

      <!-- Modal Thông tin / Chính sách / Hướng dẫn -->
      <div id="info-modal" class="modal-backdrop hidden no-print">
        <div class="modal modal-sm">
          <div class="row" style="justify-content: space-between; margin-bottom: 12px;">
            <h3 id="info-modal-title" style="margin: 0;"></h3>
            <button id="info-modal-close" type="button" class="secondary btn-sm">Đóng</button>
          </div>
          <div id="info-modal-body" class="info-modal-body"></div>
        </div>
      </div>

      <!-- Modal Chọn vai trò (lần truy cập đầu tiên & khi muốn chuyển đổi) -->
      <div id="role-modal" class="modal-backdrop hidden no-print" role="dialog" aria-modal="true" aria-labelledby="role-modal-title">
        <div class="modal modal-sm">
          <div class="row" style="justify-content: space-between; margin-bottom: 8px;">
            <h3 id="role-modal-title" style="margin: 0;">Chào mừng đến với SAMEE Quiz</h3>
            <button id="role-modal-close" type="button" class="secondary btn-sm hidden">Đóng</button>
          </div>
          <p class="muted" style="margin: 0 0 16px;">Bạn đang sử dụng với vai trò nào?</p>

          <div class="role-grid">
            <button type="button" class="role-card" data-role-option="student">
              <div class="role-card-title">Học sinh</div>
              <div class="role-card-desc">Làm bài kiểm tra, xem lịch sử điểm của mình và chia sẻ kết quả gửi giáo viên.</div>
            </button>
            <button type="button" class="role-card" data-role-option="teacher">
              <div class="role-card-title">Giáo viên</div>
              <div class="role-card-desc">Tạo đề thi mới, nhập dữ liệu học sinh, thêm nhận xét và xuất báo cáo PDF.</div>
            </button>
          </div>

          <p class="muted" style="font-size: 12.5px; margin: 14px 0 0; text-align: center;">
            Bạn có thể đổi vai trò bất cứ lúc nào ở góc trên hoặc cuối trang.
          </p>
        </div>
      </div>
    `;
  }

  // Modal thông tin
  const infoModal = document.getElementById('info-modal');
  const infoTitle = document.getElementById('info-modal-title');
  const infoBody = document.getElementById('info-modal-body');
  const infoClose = document.getElementById('info-modal-close');

  document.querySelectorAll('[data-info]').forEach((el) => {
    el.addEventListener('click', () => {
      const key = el.dataset.info;
      const item = INFO_CONTENT[key];
      if (!item || !infoModal) return;
      infoTitle.textContent = item.title;
      infoBody.innerHTML = item.html;
      infoModal.classList.remove('hidden');
    });
  });

  if (infoClose && infoModal) {
    infoClose.addEventListener('click', () => infoModal.classList.add('hidden'));
    infoModal.addEventListener('click', (e) => {
      if (e.target === infoModal) infoModal.classList.add('hidden');
    });
  }

  // Modal vai trò
  const roleModal = document.getElementById('role-modal');
  const roleClose = document.getElementById('role-modal-close');
  const roleSwitchBtn = document.getElementById('role-switch-btn');
  const footerRoleBtn = document.getElementById('footer-role-btn');

  if (roleModal) {
    roleModal.querySelectorAll('.role-card').forEach((card) => {
      card.addEventListener('click', () => {
        const chosen = card.dataset.roleOption;
        setUserRole(chosen);
        updateRoleBadge(chosen);
        roleModal.classList.add('hidden');
      });
    });

    if (roleClose) {
      roleClose.addEventListener('click', () => roleModal.classList.add('hidden'));
    }
    roleModal.addEventListener('click', (e) => {
      if (e.target === roleModal && roleModal.dataset.allowClose === 'true') {
        roleModal.classList.add('hidden');
      }
    });
  }

  if (roleSwitchBtn) roleSwitchBtn.addEventListener('click', () => openRoleModal(true));
  if (footerRoleBtn) footerRoleBtn.addEventListener('click', () => openRoleModal(true));

  window.addEventListener('samee:role-change', (e) => {
    updateRoleBadge(e.detail.role);
  });

  const savedRole = getUserRole();
  updateRoleBadge(savedRole);
  if (!savedRole) {
    openRoleModal(false);
  }

  initPWA();
}
