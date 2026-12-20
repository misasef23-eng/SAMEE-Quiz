# SAMEE Quiz (v3.0 PWA)

Ứng dụng **Progressive Web App (PWA)** kiểm tra sau buổi học tổ chức theo **Khối lớp (ưu tiên Lớp 12) → Môn học (Toán, Hóa, Sinh) → Chương/Chủ đề**, hỗ trợ công thức KaTeX, cài đặt ra màn hình chính (iPhone/Android/Desktop), làm bài offline và xuất báo cáo Dashboard PDF chuẩn A4.

## 1. Tính năng PWA mới (v3.0)
- **Cài đặt như ứng dụng gốc:** Có đầy đủ `manifest.json`, `apple-touch-icon.png` (nền trắng chuẩn iOS), `icon-192.png`, `icon-512.png`, `icon-maskable-512.png` (đã xử lý xóa viền đen).
- **Hoạt động ngoại tuyến (Offline-Ready):** `sw.js` tự động cache giao diện, thư viện KaTeX/Chart.js và các đề đã tải; dùng chiến lược *Network-first* cho đề JSON để luôn cập nhật đề mới nhất khi có mạng.
- **Nút cài nhanh:** Tự động hiển thị nút **Cài ứng dụng** trên Chrome/Edge/Android và **Cài lên iPhone** (kèm hướng dẫn chi tiết) trên Safari iOS.

## 2. Cấu trúc thư mục
```text
samee-quiz/
├── .nojekyll                    # Đảm bảo GitHub Pages phục vụ toàn bộ file tĩnh
├── manifest.json                # Khai báo PWA (relative paths cho GitHub Pages)
├── sw.js                        # Service Worker hỗ trợ offline & tự dọn cache cũ
├── index.html                   # Kho đề 3 tầng (Khối -> Môn -> Chương/Thẻ đề) & làm bài
├── dashboard.html               # Dashboard GV (lọc Khối/Môn/HS/Tuần/Tháng, biểu đồ, PDF)
├── assets/
│   ├── samee-quiz-logo.png      # Logo ngang SAMEE Quiz tách nền
│   ├── icon-192.png             # App icon 192x192 (bo góc trong suốt, không viền đen)
│   ├── icon-512.png             # App icon 512x512 (bo góc trong suốt, không viền đen)
│   ├── icon-maskable-512.png    # Adaptive icon Android (nền trắng chuẩn)
│   ├── apple-touch-icon.png     # Icon iOS 180x180 (nền trắng chuẩn)
│   └── favicon.png              # Favicon trình duyệt
├── css/style.css                # Giao diện v3.0 (Header sáng đồng bộ logo) + @media print A4
├── js/
│   ├── config.js                # Cấu hình Khối, Môn, thông tin liên hệ, chế độ lưu
│   ├── layout.js                # Header, Footer & Modal hướng dẫn/chính sách
│   ├── pwa.js                   # Đăng ký SW, nút Cài ứng dụng & chỉ báo Offline
│   ├── api.js                   # Lưu cục bộ, ghi nhớ Mã HS, xuất/nhập JSON, Google Sheets
│   ├── quiz.js                  # Kho đề 3 tầng, trạng thái Đã làm, chấm điểm KaTeX
│   └── dashboard.js             # Thống kê, biểu đồ Chart.js & xuất PDF
├── tests/
│   ├── index.json               # Danh mục đề (grade, subject, chapter)
│   ├── lop-12/{toan,hoa,sinh}/  # Đề Lớp 12 (ưu tiên mở sẵn)
│   └── lop-11/{toan,hoa,sinh}/  # Đề Lớp 11
└── backend/Code.gs              # Google Apps Script (trạng thái chờ, bật khi cần)
```

## 3. Chạy thử trên máy
```bash
cd samee-quiz
python3 -m http.server 8000
```
Truy cập `http://localhost:8000/`.
