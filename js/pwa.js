let deferredPrompt = null;

function isIos() {
  return /iphone|ipad|ipod/i.test(navigator.userAgent);
}

function isStandalone() {
  return (
    window.matchMedia('(display-mode: standalone)').matches ||
    window.navigator.standalone === true
  );
}

export function initPWA() {
  // 1. Đăng ký Service Worker
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('./sw.js').catch((err) => {
        console.warn('[SAMEE Quiz] Service Worker registration failed:', err);
      });
    });
  }

  // 2. Đồng bộ trạng thái Online / Offline trên Header
  const modePill = document.getElementById('pwa-status-pill');
  const updateOnlineStatus = () => {
    if (!modePill) return;
    if (navigator.onLine) {
      modePill.innerHTML = '<span class="mode-dot"></span>Local Mode';
      modePill.title = 'Đang trực tuyến • Lưu dữ liệu cục bộ';
    } else {
      modePill.innerHTML = '<span class="mode-dot offline"></span>Offline';
      modePill.title = 'Chế độ ngoại tuyến • Vẫn làm bài và lưu kết quả bình thường';
    }
  };
  window.addEventListener('online', updateOnlineStatus);
  window.addEventListener('offline', updateOnlineStatus);
  updateOnlineStatus();

  // 3. Nút Cài ứng dụng (Android/Chrome/Edge + hướng dẫn iOS)
  const installBtn = document.getElementById('pwa-install-btn');
  if (!installBtn || isStandalone()) return;

  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredPrompt = e;
    installBtn.classList.remove('hidden');
  });

  window.addEventListener('appinstalled', () => {
    deferredPrompt = null;
    installBtn.classList.add('hidden');
  });

  if (isIos()) {
    installBtn.classList.remove('hidden');
    installBtn.textContent = 'Cài lên iPhone';
  }

  installBtn.addEventListener('click', async () => {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      if (outcome === 'accepted') {
        installBtn.classList.add('hidden');
      }
      deferredPrompt = null;
      return;
    }

    if (isIos()) {
      const infoModal = document.getElementById('info-modal');
      const infoTitle = document.getElementById('info-modal-title');
      const infoBody = document.getElementById('info-modal-body');
      if (infoModal && infoTitle && infoBody) {
        infoTitle.textContent = 'Cài SAMEE Quiz lên màn hình chính iPhone / iPad';
        infoBody.innerHTML = `
          <ol style="padding-left:20px; margin:8px 0;">
            <li style="margin-bottom:8px;">Mở trang này bằng trình duyệt <strong>Safari</strong>.</li>
            <li style="margin-bottom:8px;">Bấm biểu tượng <strong>Chia sẻ (Share)</strong> ở thanh dưới cùng màn hình.</li>
            <li style="margin-bottom:8px;">Cuộn xuống chọn <strong>Thêm vào MH chính (Add to Home Screen)</strong>.</li>
            <li>Bấm <strong>Thêm</strong> — ứng dụng SAMEE Quiz sẽ xuất hiện như app gốc và hỗ trợ làm bài offline.</li>
          </ol>
        `;
        infoModal.classList.remove('hidden');
      }
    }
  });
}
