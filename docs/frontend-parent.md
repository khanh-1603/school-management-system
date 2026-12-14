# Frontend phụ huynh — bản xử lý conflict 14/12/2026

Nhánh local: codex/frontend-parent; đã merge upstream/main 178f515.
Bản sửa conflict chỉ lưu local, chưa push lên PR theo yêu cầu.

## Chạy

Mở terminal trong frontend:

    npm ci
    npm run dev

Mở http://localhost:5173; backend cần chạy http://localhost:8080. Vite proxy /api,
session cookie được gửi bằng credentials include. Source không có mock API.

## Chuẩn chung đã áp dụng

- Theo docs/ui/frontend_ui_guidelines.md, docs/ui/systemStatus.md và .agent/rules/frontend-rules.md.
- JavaScript, React, Tailwind; Page quản lý state/API, View nhận props. Không viết JSDoc mới trong UI.
- Dùng layout/header/sidebar/footer và components/status sẵn có; không sửa cấu trúc component chung.
- Chữ trong bảng dùng text-body-strong và text-body-md; không dùng text-mono-* ở các bảng được triển khai/cập nhật.
- Input/select/button 44px; card 12px; bảng cuộn ngang, cột học sinh ghim trái.
- Dùng nguyên layout từ main; không thay đổi kích thước hoặc hành vi khung dùng chung.
- Tái sử dụng constants/academicConstants.js và utils/assignmentUtils.js khi phù hợp.

## Chức năng

- /parent/students: hồ sơ con từ GET /api/students.
- /parent/grades?studentId=1: TX1/TX2/GK/CK, lọc năm/kỳ qua GET /api/students/:id/grades,
  chọn môn từ kết quả đã tải. SCORE_TYPES/labels nhập từ academicConstants.js.
- /parent/timetable?studentId=1: GET /api/students/:id/timetable, thứ2–6/tiết1–12,
  tách năm/kỳ và hiện phòng khi có.
- Selector dùng callback onSelectStudent của layout. GET hỗ trợ AbortController,
  response trễ không đè con mới; 401 xóa phiên, 403/404 có tải lại liên kết.
- Không tự tính điểm trung bình, không lấy khóa học của lớp làm năm học điểm/lịch.
- T-01–T-03 của upstream được giữ nguyên cả chức năng và typography.
- Seed: ph01@actvn.edu.vn / Demo@2026.

## Phạm vi bản sửa conflict

- Giữ nguyên nội dung tất cả file đã có trên main. AppRouter.jsx chỉ thêm import/route cho tính năng mới.
- Không đổi BrowserRouter, tên import AdminAuditLogsPage, route Admin, layout, component chung hoặc T-01–T-03.
- Dịch vụ phụ huynh dùng parentAcademicService.js, không ghi đè studentService.js của Admin.
- T-04 bảo vệ bản nháp bên trong module điểm danh, không yêu cầu đổi router/layout dùng chung.
- Chạy test bằng node --test tests/*.test.js; giữ nguyên package.json từ main.
- Build toàn ứng dụng hiện bị chặn bởi ba service Admin trên main import ./apiClient chưa tồn tại.
- ParentLayout trên main còn tham chiếu setClassesError chưa khai báo; giữ nguyên theo phạm vi yêu cầu.
- Kiểm tra trình duyệt dùng alias chỉ trong fixture cho apiClient bị thiếu; không thêm alias vào source.
- Hai nhánh vẫn riêng biệt. Khi ghép cả hai, giữ cả import/route được thêm trong AppRouter.jsx.
- Rà yêu cầu: đã nối tải lại lịch rỗng, tách các View dưới 200 dòng, validate năm học khi blur,
  dùng TERMS/TERM_LABELS, truncate dropdown, giữ khung bảng khi refetch và xác nhận studentId trong response.
- 5 unit test phụ huynh đạt; browser fixture kiểm tra đổi con/response trễ, lọc, lịch 12 tiết, tải lại rỗng,
  401/403/404/500 và ba kích thước màn hình. Không tuyên bố build toàn app đạt.
