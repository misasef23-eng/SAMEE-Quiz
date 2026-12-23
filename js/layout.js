import { CONFIG } from './config.js';
import { getUserRole, setUserRole } from './api.js';
import { initPWA } from './pwa.js';

const INFO_CONTENT = {
  guide: {
    title: 'Hướng dẫn sử dụng',
    html: `
      <p>Bấm nút ở góc trên bên phải để chọn bạn là <strong>Học sinh</strong> hay <strong>Giáo viên</strong>.</p>

      <h4>Dành cho học sinh</h4>
      <p><strong>Làm bài</strong></p>
      <ol>
        <li>Lần đầu: nhập <strong>mã học sinh</strong> thầy cô cho và họ tên, rồi bấm <strong>Xong</strong>.</li>
        <li>Bấm vào link đề thầy cô gửi, hoặc chọn một bài trong danh sách.</li>
        <li>Chọn đáp án là biết đúng hay sai ngay, kèm lời giải. Mỗi câu chỉ chọn một lần.</li>
        <li>Làm xong bấm nút nộp bài ở cuối trang.</li>
      </ol>
      <p><strong>Gửi kết quả</strong></p>
      <ol>
        <li>Bấm <strong>Gửi ảnh kết quả</strong>.</li>
        <li>Bấm <strong>Tải ảnh</strong> (hoặc nhấn giữ vào ảnh để lưu), rồi gửi ảnh cho thầy cô qua Zalo.</li>
      </ol>
      <p><strong>Ôn lại:</strong> gặp câu hay hoặc khó, bấm <strong>☆ Lưu câu</strong>. Sau đó ôn ở mục <strong>★ Câu đã lưu</strong> trên trang Làm bài.</p>

      <h4>Dành cho giáo viên</h4>
      <p><strong>Tạo và giao đề</strong></p>
      <ol>
        <li>Vào <strong>Quản lý đề</strong>, bấm <strong>+ Soạn đề mới</strong>.</li>
        <li>Nhập câu hỏi, đánh dấu đáp án đúng, thêm lời giải.</li>
        <li>Bấm <strong>Lưu &amp; Gửi link cho HS</strong>, rồi dán link vào nhóm lớp.</li>
      </ol>
      <p><strong>Nhận kết quả</strong></p>
      <ol>
        <li>Vào <strong>Kết quả</strong>, bấm <strong>Dán kết quả từ tin nhắn</strong>.</li>
        <li>Chọn một cách: <strong>Quét camera</strong>, <strong>Nhập từ ảnh</strong>, hoặc dán tin nhắn rồi bấm <strong>Nhập kết quả</strong>.</li>
      </ol>
      <p><strong>Gửi báo cáo cho phụ huynh:</strong> ở trang <strong>Kết quả</strong>, chọn đúng một học sinh, viết nhận xét, bấm <strong>Xuất PDF</strong>.</p>

      <h4>Cần nhớ</h4>
      <ul>
        <li>Dữ liệu nằm trên máy bạn đang dùng. Đổi máy hoặc xóa dữ liệu trình duyệt là mất.</li>
        <li>Giáo viên nên bấm <strong>Sao lưu</strong> ở trang Kết quả mỗi tuần.</li>
        <li>Camera hoặc tải ảnh không chạy trong Zalo: mở web bằng Safari hoặc Chrome.</li>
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
    title: 'Điều khoản & bảo mật',
    html: `
      <p><strong>SAMEE Quiz</strong> tôn trọng quyền riêng tư của học sinh và giáo viên:</p>
      <ul>
        <li>Kết quả bài làm được lưu trực tiếp trên thiết bị của người dùng để theo dõi tiến độ thuận tiện.</li>
        <li>Hệ thống không thu thập dữ liệu ngầm, không hiển thị quảng cáo và không chia sẻ thông tin với bên thứ ba.</li>
        <li>Học sinh chủ động chia sẻ file kết quả cho giáo viên khi có yêu cầu tổng kết định kỳ.</li>
        <li>Camera chỉ được dùng khi giáo viên bấm quét mã QR; hình ảnh được xử lý ngay trên máy, không lưu và không gửi đi.</li>
      </ul>
      <h4>Điều khoản sử dụng</h4>
      <ul>
        <li>Học sinh sử dụng đúng Mã số học sinh cá nhân để việc thống kê tiến độ tuần/tháng được chính xác.</li>
        <li>Nội dung đề kiểm tra và lời giải thuộc bản quyền biên soạn của giáo viên phụ trách lớp học, chỉ dùng cho mục đích học tập nội bộ.</li>
        <li>Khuyến nghị không xóa dữ liệu trình duyệt trước khi đã chia sẻ kết quả gửi giáo viên.</li>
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
            <a href="./editor.html" class="nav-link teacher-only ${activePage === 'editor' ? 'active' : ''}">Quản lý đề</a>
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
        <div class="footer-inner footer-compact">
          <div><strong>${CONFIG.APP_NAME}</strong> · <a href="mailto:misasef23@gmail.com">misasef23@gmail.com</a> · <a href="https://www.tiktok.com/@misasef23" target="_blank" rel="noopener">TikTok</a></div>
          <div><a href="https://vocabhabit.pages.dev/" target="_blank" rel="noopener">VocabHabit</a> · <a href="https://misasef23-eng.github.io/Math-Gear/" target="_blank" rel="noopener">Math-Gear</a> · <button type="button" class="footer-link-btn" data-info="privacy">Điều khoản & bảo mật</button> · <button type="button" class="footer-link-btn" id="footer-install-btn">Cài ứng dụng</button></div>
          <div>© ${year} ${CONFIG.APP_NAME}</div>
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

  initPWA();
}
