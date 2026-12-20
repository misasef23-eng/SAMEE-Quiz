# SAMEE Quiz (v2.0)

Web app kiểm tra sau buổi học hiện đại, hỗ trợ công thức Toán/Sinh (KaTeX), lưu kết quả cục bộ (`localStorage`), xuất/nhập file `.json` lọc trùng và Dashboard trực quan xuất báo cáo PDF chuẩn A4.

## 1. Cấu trúc thư mục
```text
samee-quiz/
├── index.html                   # Trang học sinh làm bài (Hero, thanh tiến độ, chấm điểm)
├── dashboard.html               # Dashboard GV (biểu đồ Chart.js, KPI, modal chi tiết, in PDF)
├── assets/
│   ├── samee-logo-light.png     # Logo tách nền sáng (dùng cho Header & Footer tối)
│   └── samee-logo-dark.png      # Logo tách nền tối (dùng cho Header báo cáo PDF nền trắng)
├── css/style.css                # Giao diện v2.0 + @media print chuẩn A4
├── js/
│   ├── config.js                # Cấu hình tên app, thông tin liên hệ footer, chế độ lưu
│   ├── layout.js                # Header, Footer (Khám phá, Chính sách, Thông tin) & Modal chung
│   ├── api.js                   # Lớp dữ liệu (localStorage, xuất/nhập JSON, Google Sheets)
│   ├── quiz.js                  # Logic làm bài, thanh tiến độ, đếm ngược & chấm điểm
│   └── dashboard.js             # Thống kê tuần/tháng, biểu đồ & xuất PDF
├── tests/
│   ├── index.json               # Danh sách đề thi
│   └── buoi-01.json             # Đề mẫu buổi 1
└── backend/Code.gs              # Google Apps Script (trạng thái chờ, bật khi cần)
```

## 2. Chạy thử trên máy
Vì dự án dùng ES Modules, mở bằng local server thay vì click đúp `index.html`:
```bash
cd samee-quiz
python3 -m http.server 8000
```
Truy cập `http://localhost:8000/`.

## 3. Tùy chỉnh thông tin Footer
Mở `js/config.js` và sửa mục `CONTACT` (`teacher`, `email`, `channel`, `location`) theo thông tin lớp học của bạn.

## 4. Thêm đề mới sau mỗi buổi
1. Tạo file mới trong `tests/` (ví dụ `tests/buoi-02.json`) theo mẫu `tests/buoi-01.json`.
2. Khai báo thêm 1 mục vào `tests/index.json`.

## 5. Khi nào muốn bật Google Sheets
1. Tạo Google Sheet với tab `Submissions` và dòng tiêu đề:
   `timestamp | studentId | studentName | testId | testTitle | score | total | wrongTags | answersJson`
2. Dán `backend/Code.gs` vào **Extensions → Apps Script** → **Deploy → Web app** (*Execute as: Me*, *Who has access: Anyone*).
3. Dán URL Web App vào `js/config.js` và đổi `STORAGE_MODE: 'sheets'`.
