# SAMEE Quiz (v1)

Web app kiểm tra sau buổi học tối giản, hỗ trợ công thức Toán/Sinh (KaTeX), lưu kết quả cục bộ (`localStorage`), xuất/nhập file `.json` và xuất báo cáo tuần/tháng ra PDF.

## 1. Cấu trúc thư mục
```text
samee-quiz/
├── index.html          # Trang học sinh nhập mã HS & làm bài
├── dashboard.html      # Trang tổng kết tuần/tháng, nhập dữ liệu HS & xuất PDF
├── css/style.css       # Giao diện tối giản & tối ưu in PDF (@media print)
├── js/
│   ├── config.js       # Cấu hình tên app, chế độ lưu ('local' | 'sheets') & API URL
│   ├── api.js          # Lớp dữ liệu (localStorage, xuất/nhập JSON lọc trùng, Google Sheets)
│   ├── quiz.js         # Logic làm bài & chấm điểm (tách theo type để mở rộng)
│   └── dashboard.js    # Tổng hợp điểm, lọc tuần/tháng & xuất PDF
├── tests/
│   ├── index.json      # Danh sách các đề thi hiện có
│   └── buoi-01.json    # Đề mẫu buổi 1
└── backend/Code.gs     # Google Apps Script (trạng thái chờ, kích hoạt khi cần)
```

## 2. Chạy thử trên máy
Vì dự án dùng ES Modules, mở bằng local server thay vì click đúp `index.html`:
```bash
cd samee-quiz
python3 -m http.server 8000
```
Truy cập `http://localhost:8000/`.

## 3. Luồng sử dụng (Chế độ Local mặc định)
- **Học sinh:** Nhập Mã HS, chọn đề, làm bài và nộp. Kết quả tự lưu trên máy học sinh. Khi giáo viên yêu cầu, bấm **Xuất file kết quả (.json)** gửi lại.
- **Giáo viên:** Vào `dashboard.html` → bấm **Nhập dữ liệu HS** (chọn 1 hoặc nhiều file `.json`, tự lọc trùng) → lọc theo Mã HS / Tuần / Tháng → bấm **Xuất PDF**.

## 4. Thêm đề mới sau mỗi buổi
1. Tạo file mới trong `tests/` (ví dụ `tests/buoi-02.json`) theo mẫu `tests/buoi-01.json`.
2. Khai báo thêm 1 mục vào `tests/index.json`.

## 5. Khi nào muốn bật Google Sheets
1. Tạo Google Sheet với tab `Submissions` và dòng tiêu đề:
   `timestamp | studentId | studentName | testId | testTitle | score | total | wrongTags | answersJson`
2. Dán `backend/Code.gs` vào **Extensions → Apps Script** → **Deploy → Web app** (*Execute as: Me*, *Who has access: Anyone*).
3. Dán URL Web App vào `js/config.js` và đổi `STORAGE_MODE: 'sheets'`.
