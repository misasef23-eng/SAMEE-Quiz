# SAMEE Quiz (v1.1)

Web app kiểm tra sau buổi học tối giản, hỗ trợ công thức Toán/Sinh (KaTeX), lưu kết quả cục bộ (`localStorage`), xuất/nhập file `.json` và Dashboard trực quan xuất báo cáo PDF.

## 1. Tính năng nổi bật
- **Trang học sinh (`index.html`):** Nhập Mã HS, làm bài trắc nghiệm (có đếm ngược, hiển thị KaTeX), tự chấm điểm kèm giải thích và bấm **Xuất file kết quả (.json)** gửi giáo viên khi cần.
- **Dashboard giáo viên (`dashboard.html`):**
  - Nhập 1 hoặc nhiều file `.json` cùng lúc (tự lọc trùng), Backup toàn bộ dữ liệu, xóa từng bài hoặc xóa sạch.
  - Lọc linh hoạt theo **Mã học sinh**, **Bài kiểm tra** và **Kỳ báo cáo (Tuần / Tháng / Tất cả)**.
  - **KPI & Xu hướng:** Số bài đã làm, Điểm TB thang 10 kèm so sánh tăng/giảm (`▲ / ▼`) so với kỳ trước, Điểm cao nhất/thấp nhất, Tỷ lệ câu đúng (%).
  - **Biểu đồ trực quan (Chart.js):** Biểu đồ đường tiến bộ điểm số & Biểu đồ cột ngang các chuyên đề hay sai nhất.
  - **Xem chi tiết bài làm:** Bấm vào từng dòng trong bảng để mở popup xem lại từng câu học sinh đã chọn (hỗ trợ KaTeX).
  - **Báo cáo PDF chuẩn A4:** Gõ nhanh **Nhận xét của giáo viên** rồi bấm **Xuất PDF** (tự căn trang, không cắt đôi biểu đồ/bảng).

## 2. Chạy thử trên máy
Vì dự án dùng ES Modules, mở bằng local server thay vì click đúp `index.html`:
```bash
cd samee-quiz
python3 -m http.server 8000
```
Truy cập `http://localhost:8000/`.

## 3. Thêm đề mới sau mỗi buổi
1. Tạo file mới trong `tests/` (ví dụ `tests/buoi-02.json`) theo mẫu `tests/buoi-01.json`.
2. Khai báo thêm 1 mục vào `tests/index.json`.

## 4. Khi nào muốn bật Google Sheets
1. Tạo Google Sheet với tab `Submissions` và dòng tiêu đề:
   `timestamp | studentId | studentName | testId | testTitle | score | total | wrongTags | answersJson`
2. Dán `backend/Code.gs` vào **Extensions → Apps Script** → **Deploy → Web app** (*Execute as: Me*, *Who has access: Anyone*).
3. Dán URL Web App vào `js/config.js` và đổi `STORAGE_MODE: 'sheets'`.
