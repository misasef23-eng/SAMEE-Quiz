# SAMEE Quiz

> *Một câu hỏi hôm nay, một bước tiến ngày mai — One quest, one future.*

**SAMEE Quiz** là ứng dụng web luyện tập và kiểm tra trắc nghiệm sau buổi học dành cho **Học sinh** và **Giáo viên** (hỗ trợ Toán, Hóa, Sinh lớp 11 & 12). Ứng dụng chạy hoàn toàn trên trình duyệt, không cần máy chủ, hỗ trợ cài đặt như app (**PWA**) và làm bài **offline**.

![Giao diện SAMEE Quiz](./assets/demo.jpg)

---

## Tính năng nổi bật

### Dành cho Học sinh (mặc định khi mở web)
* **Màn hình tập trung:** Tự động gom việc cần làm theo thứ tự **Ôn tập → Làm tiếp → Đề mới**, kèm thanh tiến độ khóa học và danh sách đề thu gọn theo từng chương.
* **Chấm điểm ngay lập tức:** Chọn đáp án là biết ngay đúng/sai (tô xanh/đỏ), khóa câu đã chọn và hiển thị lời giải chi tiết (hỗ trợ công thức Toán/Hóa/Sinh chuẩn **KaTeX**).
* **Tự động lưu bài làm dở:** Thoát ra hay tắt trình duyệt vẫn giữ nguyên các câu đã làm để quay lại làm tiếp.
* **Đánh dấu câu cần nhớ (`★ Câu đã lưu`):** Gắn sao các câu hay hoặc câu khó để mở ôn lại riêng bất cứ lúc nào mà không ảnh hưởng điểm số.
* **Gửi kết quả bằng ảnh kèm mã QR:** Xuất ảnh thẻ kết quả có sẵn mã QR để gửi nhanh cho thầy/cô qua Zalo, Messenger hoặc AirDrop.
* **Theo dõi kết quả & luyện lại câu sai:** Mục **Kết quả** tự thống kê 3 chuyên đề sai nhiều nhất, gom các câu hay sai để làm lại và lưu toàn bộ lịch sử bài làm.

### Dành cho Giáo viên (tự chuyển vai trò ở góc phải trên)
* **Soạn & quản lý đề ngay trên web (`Quản lý đề`):** Hỗ trợ dán nhanh cả đề (gõ LaTeX bình thường, đánh dấu `*` trước đáp án đúng) hoặc nhập từng câu có xem trước công thức.
* **Gửi đề không cần đụng code:** Tạo **link đề** (học sinh bấm link là vào thẳng bài) hoặc xuất **file `.json`** gửi trực tiếp qua Zalo / Messenger.
* **Nhập điểm từ ảnh QR / tin nhắn / file:** Tải ảnh kết quả có mã QR học sinh gửi lên (tự quét bằng `jsQR`) hoặc dán tin nhắn/nhập nhiều file cùng lúc, hệ thống tự lọc trùng.
* **Xuất báo cáo PDF gói gọn 1 trang A4:** Lọc kết quả theo khối, môn, học sinh, tuần/tháng; thêm **Nhận xét của giáo viên** và in/xuất PDF gửi phụ huynh.

---

## Hướng dẫn sử dụng nhanh

### 1. Học sinh
1. Mở web **SAMEE Quiz** (có thể bấm **Cài ứng dụng** để đưa ra màn hình chính điện thoại).
2. Nhập **ID học sinh** và **Họ và tên** ở lần đầu tiên rồi bấm **Lưu**.
3. Chọn môn học (Toán / Hóa / Sinh) và bấm **Bắt đầu** để làm bài; hoặc bấm **Thêm đề ▾** để dán link/nhập file đề thầy cô gửi.
4. Làm xong bấm **Nộp bài kiểm tra**, sau đó dùng nút **Gửi kết quả cho thầy/cô** để gửi ảnh QR hoặc tin nhắn báo điểm.

### 2. Giáo viên
1. Bấm nút vai trò ở góc trên bên phải → chuyển sang **Giáo viên**.
2. Vào **Quản lý đề** để soạn đề mới, chỉnh sửa kho đề và chia sẻ link/file `.json` cho lớp.
3. Vào **Kết quả** → nhập ảnh QR / tin nhắn / file kết quả học sinh gửi → lọc theo kỳ báo cáo, ghi nhận xét và bấm **Xuất PDF**.

---

## Dành cho Developer

### Kiến trúc & Công nghệ
* **Zero-backend Static PWA:** Thuần HTML5, CSS3, ES Modules (JavaScript), không cần bước build (`npm`/`webpack`).
* **Lưu trữ cục bộ:** `localStorage` (hồ sơ học sinh, kết quả, bản nháp bài làm, kho đề tùy chỉnh, câu hỏi yêu thích) kết hợp `Service Worker` (`sw.js`) cache tài nguyên tĩnh để hoạt động offline.
* **Thư viện sử dụng:**
  * [KaTeX](https://katex.org/) (CDN) để hiển thị công thức toán học.
  * `js/vendor/qrcode.js` & `js/vendor/jsQR.js` (nhúng cục bộ) để tạo và đọc mã QR ngay trên trình duyệt.

### Cấu trúc thư mục
```text
samee-quiz/
├── .nojekyll               # Đảm bảo GitHub Pages phục vụ đầy đủ file tĩnh
├── manifest.json           # Cấu hình cài đặt PWA
├── sw.js                   # Service Worker (cache offline)
├── index.html              # Trang làm bài (Học sinh)
├── dashboard.html          # Trang Kết quả, thống kê & xuất báo cáo PDF A4
├── editor.html             # Trang Quản lý & Soạn đề (Giáo viên)
├── assets/                 # Logo, icon PWA và ảnh demo (assets/demo.jpg)
├── css/
│   └── style.css           # Giao diện tối giản, tối ưu mobile (iPhone) & @media print A4
├── js/
│   ├── config.js           # Phiên bản, danh sách Khối/Môn, chế độ lưu trữ (local/sheets)
│   ├── layout.js           # Header, Footer, chuyển đổi vai trò Học sinh / Giáo viên
│   ├── pwa.js              # Đăng ký Service Worker & nút Cài ứng dụng
│   ├── api.js              # Lưu trữ cục bộ (kết quả, bản nháp, kho đề, hồ sơ)
│   ├── quiz.js             # Kho đề, chấm điểm tức thì, khôi phục bản nháp & nộp bài
│   ├── fav.js              # Đánh dấu & ôn lại câu hỏi yêu thích (★)
│   ├── image.js            # Vẽ thẻ ảnh kết quả kèm mã QR & quét QR từ ảnh
│   ├── share.js            # Mã hóa/giải mã link đề và tin nhắn kết quả
│   ├── send.js             # Điều phối gửi kết quả (Web Share API / copy / tải file)
│   ├── codec.js            # Nén/giải nén dữ liệu chia sẻ
│   ├── analytics.js        # Tính kỳ báo cáo theo lịch & thống kê chuyên đề yếu
│   ├── dashboard.js        # Logic trang Kết quả, xem chi tiết bài làm & in PDF
│   ├── editor.js           # Trình soạn đề (dán nhanh, xem trước KaTeX, xuất/nhập JSON)
│   ├── util.js             # Escape HTML & chuẩn hóa mã học sinh
│   └── vendor/             # qrcode.js & jsQR.js
├── tests/                  # Kho đề JSON mẫu (index.json + thư mục theo khối/môn)
└── backend/
    └── Code.gs             # Google Apps Script (dự phòng khi muốn bật STORAGE_MODE: 'sheets')
```

### Chạy thử cục bộ (Local)
Do sử dụng ES Modules và `fetch()` đọc file JSON trong `tests/`, cần chạy qua một web server tĩnh:

```bash
python3 -m http.server 8000
```
Sau đó mở trình duyệt tại `http://localhost:8000/`.

### Deploy
* **GitHub Pages / Cloudflare Pages:** Đẩy toàn bộ mã nguồn lên nhánh chính (root) và bật Pages. Không cần cấu hình build command.
* **Cập nhật phiên bản:** Khi sửa CSS/JS, tăng phiên bản ở `CACHE_NAME` trong `sw.js`, `VERSION` trong `js/config.js` và tham số `?v=` trong các file HTML để trình duyệt tự làm mới cache.

### Định dạng file đề JSON (`tests/`)
Mỗi đề trong `tests/lop-XX/<mon>/*.json` có cấu trúc:
```json
{
  "testId": "SINH11-C4-B01",
  "grade": "11",
  "subject": "Sinh",
  "chapter": "Chương 4: Sinh sản ở sinh vật",
  "title": "Bài 24: Khái quát về sinh sản ở sinh vật",
  "date": "2026-12-22",
  "questions": [
    {
      "id": "q1",
      "type": "mcq",
      "tag": "Khái quát sinh sản",
      "question": "Nội dung câu hỏi (hỗ trợ $LaTeX$)...",
      "options": ["Đáp án A", "Đáp án B", "Đáp án C", "Đáp án D"],
      "answer": 1,
      "explanation": "Lời giải chi tiết..."
    }
  ]
}
```
Sau khi thêm file đề mới, khai báo đường dẫn tương ứng vào `tests/index.json` để đề tự động hiển thị trên kho đề.
