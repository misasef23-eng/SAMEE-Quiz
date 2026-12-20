# SAMEE Quiz (v2.2)

Web app kiểm tra sau buổi học tổ chức theo **Khối lớp (ưu tiên Lớp 12) → Môn học (Toán, Hóa, Sinh) → Chương/Chủ đề**, hỗ trợ công thức KaTeX, lưu cục bộ (`localStorage`), xuất/nhập `.json` lọc trùng và Dashboard xuất báo cáo PDF A4.

## 1. Cấu trúc thư mục
```text
samee-quiz/
├── .nojekyll                    # Đảm bảo GitHub Pages phục vụ toàn bộ file tĩnh chuẩn xác
├── index.html                   # Kho đề 3 tầng (Khối -> Môn -> Chương/Thẻ đề) & làm bài
├── dashboard.html               # Dashboard GV (lọc Khối/Môn/HS/Tuần/Tháng, biểu đồ, PDF)
├── assets/
│   └── samee-logo.png           # Logo SAMEE giữ nguyên màu gốc (#717074) tách nền trong suốt
├── css/style.css                # Giao diện v2.2 (Header/Footer nền đen chuẩn logo) + @media print A4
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

## 2. Lưu ý khi đẩy lên GitHub Pages
- Đẩy **toàn bộ nội dung bên trong thư mục `samee-quiz/`** (bao gồm `index.html`, `dashboard.html`, `.nojekyll`, `assets/`, `css/`, `js/`, `tests/`) lên thư mục gốc (root) của repo.
- Không đổi tên hoa/thường thư mục `tests/` và file `tests/index.json`.

## 3. Chạy thử trên máy
```bash
cd samee-quiz
python3 -m http.server 8000
```
Truy cập `http://localhost:8000/`.
