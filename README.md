# SAMEE Quiz (v3.8)

Ứng dụng web (hỗ trợ cài đặt PWA & làm bài offline) kiểm tra kiến thức sau mỗi buổi học, phân loại theo **Khối lớp (ưu tiên Lớp 12) → Môn học (Toán, Hóa, Sinh) → Chương/Chủ đề**, tích hợp **Hệ thống quản lý & chia sẻ file đề trực tiếp qua Zalo / Messenger** và trang **Kết quả** xuất báo cáo PDF khổ A4.

---

## 1. Luồng sử dụng khép kín (không cần đụng code hay GitHub)

### Giáo viên tạo & gửi đề
1. Chọn vai trò **Giáo viên** → mở mục **Quản lý đề** trên thanh Header.
2. Soạn đề bằng **Dán nhanh cả đề** (gõ công thức LaTeX 1 dấu `\` bình thường, đánh dấu `*` trước đáp án đúng) hoặc nhập từng câu kèm **xem trước KaTeX**.
3. Bấm **Lưu vào kho đề** hoặc **Lưu & Chia sẻ (Zalo / Mess)**:
   - Trên **iPhone / Android:** Mở thẳng bảng Share Sheet để gửi file đề `.json` vào nhóm **Zalo / Messenger / AirDrop**.
   - Trên **máy tính:** Tự tải file `.json` về máy để kéo thả thẳng vào Zalo / Messenger.
4. Trong danh sách **Quản lý kho đề**, giáo viên có thể **Chia sẻ**, **Tải file**, **Sửa**, **Xóa**, **Chia sẻ cả bộ đề** hoặc **Nhập file đề (.json)** bất cứ lúc nào.

### Học sinh nhập đề & gửi kết quả
1. Tải file đề `.json` giáo viên gửi trên Zalo / Messenger về điện thoại hoặc máy tính.
2. Mở **SAMEE Quiz** → nhập **Mã số học sinh** → bấm **+ Nhập đề từ GV** → chọn file đề vừa tải.
3. Hệ thống tự động đưa đề vào đúng Khối / Môn / Chương và chuyển thẳng tới đề đó → bấm **Làm bài →**.
4. Làm xong bấm **Chia sẻ kết quả** để gửi lại file điểm cho giáo viên qua Zalo / Messenger / AirDrop.

### Giáo viên tổng kết tuần / tháng
1. Vào mục **Kết quả** → bấm **Nhập dữ liệu HS** (chọn 1 hoặc nhiều file học sinh gửi cùng lúc, hệ thống tự lọc trùng).
2. Lọc theo **Khối**, **Môn học**, **Mã HS**, **Bài kiểm tra**, **Tuần / Tháng**; bấm vào từng dòng để xem chi tiết từng câu làm (hỗ trợ cả đề tự tạo).
3. Gõ **Nhận xét của giáo viên** → bấm **Xuất PDF** gửi phụ huynh.

---

## 2. Cấu trúc thư mục
```text
samee-quiz/
├── .nojekyll                    # Đảm bảo GitHub Pages phục vụ đầy đủ file tĩnh
├── manifest.json                # Cấu hình cài đặt PWA ra màn hình chính
├── sw.js                        # Service Worker hỗ trợ làm bài offline
├── index.html                   # Trang làm bài & nút "+ Nhập đề từ GV"
├── dashboard.html               # Trang Kết quả: biểu đồ, xem chi tiết, nhận xét & xuất PDF
├── editor.html                  # Trang Quản lý & Tạo đề (chỉ hiện với Giáo viên)
├── assets/                      # Logo & bộ 5 App Icon PWA (#a23c3e)
├── css/style.css                # Giao diện đỏ đô – giấy ấm (#f6f5f3) + @media print A4
├── js/
│   ├── config.js                # Cấu hình Khối, Môn, thông tin liên hệ
│   ├── layout.js                # Header, Footer, Modal chọn vai trò & hướng dẫn
│   ├── pwa.js                   # Đăng ký Service Worker & cài ứng dụng
│   ├── api.js                   # Quản lý kho đề cục bộ, chia sẻ file (Web Share API) & kết quả
│   ├── quiz.js                  # Kho đề 3 tầng (gộp đề sẵn + đề nhập từ GV) & chấm điểm KaTeX
│   ├── dashboard.js             # Thống kê tuần/tháng, biểu đồ Chart.js & xuất PDF
│   └── editor.js                # Quản lý file đề + Trình soạn đề dán nhanh / KaTeX
├── tests/                       # Bộ đề mẫu đi kèm sẵn (Lớp 12 & Lớp 11 — Toán, Hóa, Sinh)
└── backend/Code.gs              # Google Apps Script (trạng thái chờ, bật khi cần đồng bộ online)
```

---

## 3. Chạy thử & Deploy
- **Chạy thử trên máy:**
  ```bash
  cd samee-quiz
  python3 -m http.server 8000
  ```
  Truy cập `http://localhost:8000/`.
- **Deploy GitHub Pages / Cloudflare Pages:** Đẩy toàn bộ nội dung **bên trong** thư mục `samee-quiz/` lên thư mục gốc của repo (chỉ cần deploy web 1 lần, từ đó về sau giáo viên tạo và chia sẻ đề hoàn toàn qua giao diện web).
