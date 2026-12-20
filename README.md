# SAMEE Quiz (v3.6)

Ứng dụng web (hỗ trợ cài đặt PWA & làm bài offline) kiểm tra kiến thức sau mỗi buổi học, tổ chức theo **Khối lớp (ưu tiên Lớp 12) → Môn học (Toán, Hóa, Sinh) → Chương/Chủ đề**, tích hợp sẵn công cụ **Tạo đề trực quan (KaTeX)** và trang **Kết quả** xuất báo cáo PDF khổ A4.

---

## 1. Cấu trúc thư mục
```text
samee-quiz/
├── .nojekyll                    # Đảm bảo GitHub Pages phục vụ đầy đủ file tĩnh
├── manifest.json                # Cấu hình ứng dụng cài đặt ra màn hình chính (PWA)
├── sw.js                        # Service Worker hỗ trợ tải nhanh & làm bài offline
├── index.html                   # Trang làm bài: kho đề 3 tầng, đếm ngược, chấm điểm KaTeX
├── dashboard.html               # Trang Kết quả: lọc, biểu đồ, xem chi tiết, nhận xét & in PDF
├── editor.html                  # Trang Tạo đề (chỉ hiện với Giáo viên): dán nhanh, form KaTeX, xuất JSON
├── assets/
│   ├── samee-quiz-logo.png      # Logo ngang SAMEE Quiz (#a23c3e)
│   ├── icon-192.png             # App icon 192x192
│   ├── icon-512.png             # App icon 512x512
│   ├── icon-maskable-512.png    # Adaptive icon Android
│   ├── apple-touch-icon.png     # Icon iOS 180x180
│   └── favicon.png              # Favicon trình duyệt
├── css/style.css                # Giao diện đỏ đô – giấy ấm (#f6f5f3) + @media print A4
├── js/
│   ├── config.js                # Cấu hình Khối, Môn, thông tin liên hệ & chế độ lưu
│   ├── layout.js                # Header, Footer, Modal chọn vai trò & hướng dẫn
│   ├── pwa.js                   # Đăng ký Service Worker & hướng dẫn cài ứng dụng
│   ├── api.js                   # Lưu cục bộ, phân quyền, chia sẻ iPhone (Web Share API), xuất/nhập JSON
│   ├── quiz.js                  # Kho đề 3 tầng, trạng thái Đã làm & chấm điểm
│   ├── dashboard.js             # Thống kê tuần/tháng, biểu đồ Chart.js & xuất PDF
│   └── editor.js                # Trình tách đề dán nhanh, xem trước KaTeX & xuất 2 file JSON
├── tests/
│   ├── index.json               # Danh mục tất cả đề thi
│   ├── lop-12/{toan,hoa,sinh}/  # Đề Lớp 12 (mở sẵn mặc định)
│   └── lop-11/{toan,hoa,sinh}/  # Đề Lớp 11
└── backend/Code.gs              # Google Apps Script (trạng thái chờ, bật khi cần)
```

---

## 2. Phân quyền Học sinh & Giáo viên
- **Lần truy cập đầu tiên:** Hệ thống hiển thị hộp thoại hỏi vai trò **Học sinh** hay **Giáo viên** (có thể đổi bất cứ lúc nào ở góc phải Header hoặc mục *Đổi vai trò* ở Footer).
- **Học sinh:** Làm bài, xem lại điểm/biểu đồ của mình và **Chia sẻ kết quả** (không hiện mục *Tạo đề*, không có quyền xóa/sửa dữ liệu hay viết nhận xét).
- **Giáo viên:** Có thêm mục **Tạo đề** trên Header, toàn quyền nhập/gộp/xóa/sao lưu dữ liệu, viết **Nhận xét của giáo viên** và **Xuất PDF** gửi phụ huynh.

---

## 3. Thao tác Xuất, Chia sẻ & Nhập dữ liệu
### Học sinh gửi kết quả
- Sau khi nộp bài, kết quả tự lưu trên thiết bị theo **Mã số học sinh**.
- Bấm **Chia sẻ kết quả** (ở thanh thông tin trang chủ, màn hình sau khi nộp bài, hoặc trang **Kết quả**):
  - Trên **iPhone / Android:** Mở thẳng bảng Share Sheet gốc để gửi file `.json` qua Zalo, Messenger, AirDrop hoặc Lưu vào Tệp.
  - Trên **máy tính:** Tự động tải file `.json` về máy (hoặc bấm trực tiếp nút **Tải (.json)**).

### Giáo viên nhập & tổng kết
1. Chuyển sang vai trò **Giáo viên** → mở mục **Kết quả**.
2. Bấm **Nhập dữ liệu HS** → chọn 1 hoặc nhiều file `.json` học sinh gửi cùng lúc (hệ thống tự gộp và **tự động bỏ qua bài trùng**).
3. Lọc theo **Khối**, **Môn học**, **Mã HS**, **Bài kiểm tra**, **Tuần/Tháng**; bấm vào từng dòng để xem chi tiết từng câu học sinh đã chọn.
4. Gõ **Nhận xét của giáo viên** (tùy chọn) → bấm **Xuất PDF** để in/lưu báo cáo chuẩn A4.
5. Dùng **Sao lưu (.json)** định kỳ để dự phòng toàn bộ dữ liệu trên máy giáo viên.

---

## 4. Tạo đề kiểm tra mới (không cần gõ JSON tay)
1. Ở vai trò **Giáo viên**, bấm **Tạo đề** trên thanh Header (`editor.html`).
2. Điền thông tin chung: **Khối lớp**, **Môn học**, **Chương/Chủ đề** (có gợi ý chương sẵn để không gõ lệch tên), **Tên buổi học**, **Thời gian** — hệ thống tự tạo sẵn **Mã đề** và **Đường dẫn file**.
   - Có thể chọn **Mở đề có sẵn để sửa** hoặc **Mở file .json** nếu muốn chỉnh sửa đề cũ.
3. Nhập câu hỏi bằng 1 trong 2 cách (hoặc kết hợp cả hai):
   - **Cách 1 — Dán nhanh cả đề:** Dán văn bản theo mẫu bên dưới rồi bấm **Tách thành câu hỏi** (gõ LaTeX 1 dấu `\` bình thường, không cần gõ `\\`):
     ```text
     Câu 1 [Đạo hàm]: Tìm khoảng nghịch biến của $y = x^3 - 3x^2 + 2$.
     *A. $(0; 2)$
     B. $(-\infty; 0)$
     C. $(2; +\infty)$
     D. $(-2; 0)$
     Giải thích: Ta có $y' = 3x^2 - 6x < 0 \Leftrightarrow 0 < x < 2$.
     ```
     *(Hỗ trợ đánh dấu đáp án đúng bằng dấu `*` trước `A./B./C./D.` hoặc dòng riêng `Đáp án: A`.)*
   - **Cách 2 — Chỉnh sửa từng câu:** Dùng form bên dưới để sửa câu hỏi, chọn đáp án đúng bằng nút tròn và **xem trước công thức KaTeX ngay bên cạnh**.
4. Bấm **Tải cả 2 file (Đề + index.json)** (hoặc mở khung **Xem & Copy JSON** để dán trực tiếp trên GitHub Web):
   - Đặt file đề vào đúng đường dẫn hiển thị (ví dụ `tests/lop-12/toan/chuong-1-buoi-03.json`).
   - Ghi đè `index.json` vào `tests/index.json` → commit & push lên GitHub Pages.

---

## 5. Chạy thử & Triển khai
- **Chạy thử trên máy:**
  ```bash
  cd samee-quiz
  python3 -m http.server 8000
  ```
  Truy cập `http://localhost:8000/`.
- **Deploy GitHub Pages / Cloudflare Pages:** Đẩy toàn bộ nội dung **bên trong** thư mục `samee-quiz/` lên thư mục gốc của repo.

---

## 6. Kích hoạt Google Sheets (khi muốn đồng bộ online sau này)
1. Tạo Google Sheet có tab tên `Submissions` với dòng tiêu đề:
   `timestamp | studentId | studentName | grade | subject | chapter | testId | testTitle | score | total | wrongTags | answersJson`
2. Dán nội dung `backend/Code.gs` vào **Extensions → Apps Script** → **Deploy → New deployment → Web app** (*Execute as: Me*, *Who has access: Anyone*).
3. Dán URL Web App vào `API_URL` trong `js/config.js` và đổi `STORAGE_MODE: 'sheets'`.
