import { CONFIG } from './config.js';
import { initPWA } from './pwa.js';

const INFO_CONTENT = {
  guide: {
    title: 'Hướng dẫn sử dụng SAMEE Quiz',
    html: `
      <p><strong>1. Dành cho Học sinh:</strong></p>
      <ul>
        <li>Nhập đúng <strong>Mã số học sinh</strong> được giáo viên cấp (ví dụ: <code>HS01</code>) — hệ thống sẽ tự ghi nhớ cho các lần làm bài tiếp theo.</li>
        <li>Chọn <strong>Khối lớp</strong> (mặc định mở sẵn Lớp 12) → chọn <strong>Môn học</strong> (Toán, Hóa, Sinh) → bấm <strong>Làm bài →</strong> trên thẻ đề tương ứng.</li>
        <li>Hoàn thành và nộp bài để xem điểm kèm lời giải chi tiết ngay lập tức.</li>
        <li>Khi giáo viên yêu cầu tổng kết tuần/tháng, bấm <strong>Xuất file kết quả (.json)</strong> và gửi qua kênh lớp học.</li>
      </ul>
      <p><strong>2. Dành cho Giáo viên:</strong></p>
      <ul>
        <li>Vào trang <strong>Dashboard GV</strong> → bấm <strong>Nhập dữ liệu HS</strong> để gộp nhiều file kết quả cùng lúc (tự động lọc trùng).</li>
        <li>Lọc theo Khối, Môn học, Mã HS, Bài kiểm tra và Tuần/Tháng, ghi nhận xét rồi bấm <strong>Xuất PDF</strong> gửi phụ huynh.</li>
      </ul>
    `
  },
  roadmap: {
    title: 'Lộ trình nâng cấp SAMEE Quiz',
    html: `
      <ul>
        <li><strong>Hiện tại:</strong> Kho đề theo Khối 12/11 → Môn Toán/Hóa/Sinh → Chương/Chủ đề, hiển thị công thức chuẩn, chấm điểm kèm giải thích và báo cáo Dashboard xuất PDF A4.</li>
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
        <li>Học sinh chủ động xuất file kết quả và gửi cho giáo viên khi có yêu cầu tổng kết định kỳ.</li>
      </ul>
    `
  },
  terms: {
    title: 'Điều khoản & Quy chuẩn làm bài',
    html: `
      <ul>
        <li>Học sinh sử dụng đúng Mã số học sinh cá nhân để việc thống kê tiến độ tuần/tháng được chính xác.</li>
        <li>Nội dung đề kiểm tra và lời giải thuộc bản quyền biên soạn của giáo viên phụ trách lớp học, chỉ dùng cho mục đích học tập nội bộ.</li>
        <li>Khuyến nghị không xóa dữ liệu trình duyệt trước khi đã xuất file kết quả gửi giáo viên.</li>
      </ul>
    `
  }
};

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
            <a href="./dashboard.html" class="nav-link ${activePage === 'dashboard' ? 'active' : ''}">Dashboard GV</a>
            <button type="button" class="nav-link nav-btn" data-info="guide">Hướng dẫn</button>
            <button type="button" id="pwa-install-btn" class="install-btn hidden">Cài ứng dụng</button>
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
                <li><a href="./dashboard.html">Dashboard giáo viên</a></li>
                <li><button type="button" class="footer-link-btn" data-info="guide">Hướng dẫn sử dụng</button></li>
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

      <div id="info-modal" class="modal-backdrop hidden no-print">
        <div class="modal modal-sm">
          <div class="row" style="justify-content: space-between; margin-bottom: 12px;">
            <h3 id="info-modal-title" style="margin: 0;"></h3>
            <button id="info-modal-close" type="button" class="secondary btn-sm">Đóng</button>
          </div>
          <div id="info-modal-body" class="info-modal-body"></div>
        </div>
      </div>
    `;
  }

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

  initPWA();
}
