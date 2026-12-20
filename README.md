# SAMEE Quiz (v3.1)

Ứng dụng web (hỗ trợ cài đặt PWA & làm bài offline) kiểm tra kiến thức sau mỗi buổi học, phân loại theo **Khối lớp (ưu tiên Lớp 12) → Môn học (Toán, Hóa, Sinh) → Chương/Chủ đề**, đồng bộ bảng màu đỏ đô – giấy ấm cùng hệ sinh thái sản phẩm.

## 1. Cấu trúc thư mục
```text
samee-quiz/
├── .nojekyll                    # Đảm bảo GitHub Pages phục vụ đầy đủ file tĩnh
├── manifest.json                # Cấu hình ứng dụng cài đặt ra màn hình chính
├── sw.js                        # Service Worker hỗ trợ tải nhanh & làm bài offline
├── index.html                   # Trang học sinh: kho đề 3 tầng & làm bài
├── dashboard.html               # Dashboard giáo viên: lọc, biểu đồ, xem chi tiết, xuất PDF A4
├── assets/
│   ├── samee-quiz-logo.png      # Logo ngang SAMEE Quiz tông đỏ đô (#a23c3e)
│   ├── icon-192.png             # App icon 192x192 (bo góc trong suốt)
│   ├── icon-512.png             # App icon 512x512 (bo góc trong suốt)
│   ├── icon-maskable-512.png    # Adaptive icon Android
│   ├── apple-touch-icon.png     # Icon iOS 180x180
│   └── favicon.png              # Favicon trình duyệt
├── css/style.css                # Giao diện đỏ đô – nền giấy ấm (#f6f5f3) + in PDF A4
├── js/
│   ├── config.js                # Cấu hình Khối, Môn, thông tin liên hệ & chế độ lưu
│   ├── layout.js                # Header, Footer & Modal hướng dẫn / chính sách
│   ├── pwa.js                   # Đăng ký Service Worker & hướng dẫn cài ứng dụng
│   ├── api.js                   # Lưu dữ liệu, ghi nhớ Mã HS, xuất/nhập JSON lọc trùng
│   ├── quiz.js                  # Kho đề 3 tầng, trạng thái bài làm & chấm điểm KaTeX
│   └── dashboard.js             # Thống kê tuần/tháng, biểu đồ Chart.js & xuất PDF
├── tests/
│   ├── index.json               # Danh mục đề (grade, subject, chapter)
│   ├── lop-12/{toan,hoa,sinh}/  # Đề Lớp 12 (ưu tiên mở sẵn)
│   └── lop-11/{toan,hoa,sinh}/  # Đề Lớp 11
└── backend/Code.gs              # Google Apps Script (trạng thái chờ, kích hoạt khi cần)
```

## 2. Triển khai (GitHub Pages / Cloudflare Pages)
- Đẩy toàn bộ nội dung **bên trong** thư mục `samee-quiz/` lên thư mục gốc của repository.
- Chạy thử trên máy:
```bash
cd samee-quiz
python3 -m http.server 8000
```
Mở `http://localhost:8000/`.

## 3. Thêm đề mới sau mỗi buổi học
1. Tạo file JSON mới trong `tests/lop-12/...` hoặc `tests/lop-11/...`.
2. Khai báo thêm mục tương ứng vào `tests/index.json`.
