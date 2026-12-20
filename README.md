# SAMEE Quiz (v2.1)

Web app kiểm tra sau buổi học tổ chức theo **Khối lớp (ưu tiên Lớp 12) → Môn học (Toán, Hóa, Sinh) → Chương/Chủ đề**, hỗ trợ công thức KaTeX, lưu cục bộ (`localStorage`), xuất/nhập `.json` lọc trùng và Dashboard xuất báo cáo PDF A4.

## 1. Cấu trúc thư mục
```text
samee-quiz/
├── index.html                   # Kho đề 3 tầng (Khối -> Môn -> Chương/Thẻ đề) & làm bài
├── dashboard.html               # Dashboard GV (lọc Khối/Môn/HS/Tuần/Tháng, biểu đồ, PDF)
├── assets/
│   ├── samee-logo-light.png     # Logo tách nền cho Header & Footer tối
│   └── samee-logo-dark.png      # Logo tách nền cho đầu trang báo cáo PDF
├── css/style.css                # Giao diện v2.1 + @media print chuẩn A4
├── js/
│   ├── config.js                # Cấu hình Khối, Môn, thông tin liên hệ, chế độ lưu
│   ├── layout.js                # Header, Footer & Modal hướng dẫn/chính sách
│   ├── api.js                   # Lưu cục bộ, ghi nhớ Mã HS, xuất/nhập JSON, Google Sheets
│   ├── quiz.js                  # Kho đề 3 tầng, trạng thái Đã làm, chấm điểm KaTeX
│   └── dashboard.js             # Thống kê, biểu đồ Chart.js & xuất PDF
├── tests/
│   ├── index.json               # Danh mục tất cả đề (khai báo grade, subject, chapter)
│   ├── lop-12/{toan,hoa,sinh}/  # Đề Lớp 12 (mở sẵn mặc định)
│   └── lop-11/{toan,hoa,sinh}/  # Đề Lớp 11
└── backend/Code.gs              # Google Apps Script (trạng thái chờ, bật khi cần)
```

## 2. Chạy thử trên máy
```bash
cd samee-quiz
python3 -m http.server 8000
```
Truy cập `http://localhost:8000/`.

## 3. Thêm đề mới sau mỗi buổi học
1. Đặt file JSON mới vào đúng thư mục môn/khối, ví dụ `tests/lop-12/toan/chuong-2-buoi-01.json`.
2. Thêm 1 mục vào `tests/index.json` với đầy đủ `grade` (`"12"` hoặc `"11"`), `subject` (`"Toán"`, `"Hóa"`, `"Sinh"`), `chapter`, `title`, `questionsCount`, `timeLimitMinutes`, `file`.

## 4. Khi nào muốn bật Google Sheets
1. Tạo Google Sheet với tab `Submissions` và dòng tiêu đề:
   `timestamp | studentId | studentName | grade | subject | chapter | testId | testTitle | score | total | wrongTags | answersJson`
2. Dán `backend/Code.gs` vào **Extensions → Apps Script** → **Deploy → Web app** (*Execute as: Me*, *Who has access: Anyone*).
3. Dán URL Web App vào `js/config.js` và đổi `STORAGE_MODE: 'sheets'`.
