// Ảnh kết quả kèm mã QR: học sinh gửi ảnh, giáo viên nhập thẳng từ ảnh
import { buildResultMessage } from './share.js';
import { markRowsSent } from './api.js';

async function drawCard(rows) {
  const text = await buildResultMessage(rows);
  const qr = window.qrcode(0, 'M');
  qr.addData((text.match(/SQR1\S+/g) || [text]).join('\n'));
  qr.make();
  const n = qr.getModuleCount();
  const cell = Math.max(3, Math.floor(400 / n));
  const size = n * cell;
  const c = document.createElement('canvas');
  c.width = 1080;
  c.height = 330 + rows.length * 150 + size + 130;
  const g = c.getContext('2d');
  const write = (s, x, y, px, color = '#2b2b2b', weight = 400) => {
    g.font = `${weight} ${px}px system-ui, sans-serif`;
    g.fillStyle = color;
    g.fillText(s, x, y, 1080 - x - 70);
  };
  g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height);
  g.fillStyle = '#9a3b3e'; g.fillRect(0, 0, c.width, 14);
  write('SAMEE Quiz', 70, 100, 50, '#9a3b3e', 800);
  write('Kết quả bài làm', 70, 150, 32, '#777');
  write(rows[0].studentName || rows[0].studentId, 70, 235, 46, '#2b2b2b', 700);
  write(`Mã HS: ${rows[0].studentId}`, 70, 280, 28, '#777');
  rows.forEach((r, i) => {
    const y = 320 + i * 150;
    g.fillStyle = '#f7f4f2'; g.fillRect(70, y, 940, 130);
    write(r.testTitle, 95, y + 48, 32, '#2b2b2b', 600);
    write(`Đúng ${r.score}/${r.total} câu · ${new Date(r.timestamp).toLocaleString('vi-VN')}`, 95, y + 87, 27, '#9a3b3e', 600);
    if (r.wrongTags) write(`Cần ôn: ${r.wrongTags}`, 95, y + 118, 23, '#777');
  });
  const top = 350 + rows.length * 150;
  const left = Math.round((1080 - size) / 2);
  g.fillStyle = '#000';
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (qr.isDark(y, x)) g.fillRect(left + x * cell, top + y * cell, cell, cell);
  write('Thầy/cô nhập kết quả bằng cách chọn ảnh này trên trang Kết quả', 140, top + size + 70, 26, '#777');
  return c;
}

export async function sendResultsImage(rows) {
  if (!rows.length) return;
  const canvas = await drawCard(rows);
  const blob = await new Promise((ok) => canvas.toBlob(ok, 'image/png'));
  const file = new File([blob], `ket-qua-${Date.now()}.png`, { type: 'image/png' });
  const url = URL.createObjectURL(blob);
  const box = document.createElement('div');
  box.className = 'modal-backdrop no-print';
  box.innerHTML = `<div class="modal" style="max-width:420px;max-height:92vh;overflow:auto;">
    <img src="${url}" alt="Ảnh kết quả" style="width:100%;border:1px solid #ddd;border-radius:8px;">
    <p class="muted" style="font-size:13px;">Không tải được? Nhấn giữ vào ảnh để lưu.</p>
    <div class="row"><button type="button" data-a="share">Gửi ảnh</button>
    <a class="btn-link" download="${file.name}" href="${url}">Tải ảnh</a>
    <button type="button" class="secondary" data-a="close">Đóng</button></div></div>`;
  document.body.appendChild(box);
  const share = box.querySelector('[data-a=share]');
  if (!navigator.canShare?.({ files: [file] })) share.remove();
  share.addEventListener('click', () => navigator.share({ files: [file] }).then(() => markRowsSent(rows)).catch(() => {}));
  box.querySelector('a').addEventListener('click', () => markRowsSent(rows));
  box.querySelector('[data-a=close]').addEventListener('click', () => { box.remove(); URL.revokeObjectURL(url); });
}

export async function readQrFromImage(file) {
  const img = await createImageBitmap(file);
  const c = document.createElement('canvas');
  c.width = img.width; c.height = img.height;
  const g = c.getContext('2d');
  g.drawImage(img, 0, 0);
  return window.jsQR(g.getImageData(0, 0, c.width, c.height).data, c.width, c.height)?.data || '';
}

// Quét QR trực tiếp bằng camera; trả về nội dung mã, hoặc '' nếu người dùng đóng
export async function scanQrFromCamera() {
  const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment', width: { ideal: 1280 } } });
  const box = document.createElement('div');
  box.className = 'modal-backdrop no-print';
  box.style.zIndex = 1000;
  box.innerHTML = `<div class="modal" style="max-width:480px;">
    <video playsinline muted style="width:100%;border-radius:8px;background:#000;"></video>
    <p class="muted" style="font-size:13px;">Đưa mã QR của học sinh vào khung hình.</p>
    <button type="button" class="secondary">Đóng</button></div>`;
  document.body.appendChild(box);
  const video = box.querySelector('video');
  const canvas = document.createElement('canvas');
  const g = canvas.getContext('2d', { willReadFrequently: true });
  return new Promise((resolve) => {
    let done = false;
    const finish = (text) => {
      if (done) return;
      done = true;
      stream.getTracks().forEach((t) => t.stop());
      box.remove();
      resolve(text);
    };
    const tick = () => {
      if (done) return;
      if (video.videoWidth) {
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        g.drawImage(video, 0, 0);
        const code = window.jsQR(g.getImageData(0, 0, canvas.width, canvas.height).data, canvas.width, canvas.height);
        if (code?.data.includes('SQR1')) return finish(code.data);
      }
      setTimeout(tick, 200);
    };
    box.querySelector('button').addEventListener('click', () => finish(''));
    video.srcObject = stream;
    video.play().then(tick).catch(() => finish(''));
  });
}
