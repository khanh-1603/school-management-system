# Frontend phụ huynh — bản cập nhật 13/12/2026

Nhánh local: codex/frontend-parent; đã đồng bộ upstream/main ff87649.
Không push GitHub, không tạo PR theo yêu cầu của bạn.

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
- Desktop sidebar228px, topbar mobile/tablet64px sticky, drawer Esc.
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
- T-01–T-03 của upstream được giữ nguyên chức năng; typography bảng được cập nhật chung.
- Seed: ph01@actvn.edu.vn / Demo@2026.

## Kiểm tra

- npm run build đạt; npm test: 4 test service/filters đạt.
- ESLint các file tính năng mới đạt; không tuyên bố lint toàn repo đạt vì còn file upstream ngoài phạm vi.
- Chrome headless API fixtures ở 1440/820/390px; preview kèm gói là dữ liệu kiểm thử.
- Kiểm tra chọn con, bảng điểm, thời khóa biểu, danh sách rỗng,404 và tải lại liên kết.

## Tích hợp hai bản

Đây là hai frontend source đầy đủ trên hai nhánh local độc lập, không phải hai bản
để chép đè lần lượt. Khi ghép vào cùng repo, giữ router của bản giáo viên (có T-04),
thêm import StudentsPage và ba route con students/grades/timetable trong ParentLayout
từ bản phụ huynh; chép StudentsPage/View và studentService từ bản phụ huynh.
Giữ một bản src/features/academic; academic.js chỉ được dùng bởi bản phụ huynh.
Giữ ParentLayout đã cập nhật của phụ huynh, TeacherLayout của giáo viên.
Không thay đổi hoặc ghi đè backend khi tích hợp các file frontend.
