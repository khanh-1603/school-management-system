# PROJECT CODE CONTEXT — SCHOOL MANAGEMENT SYSTEM (FRONTEND)

## 1. Tech Stack & Ràng buộc cứng
- **Repo:** Monorepo `school_management_system` (`backend/`: Java 25, Spring Boot 4.2.0, Spring JDBC, SQLite; `frontend/`: React 19 + Vite).
- **Ngôn ngữ Frontend:** **JavaScript thuần (`.jsx`, `.js`) — TUYỆT ĐỐI KHÔNG dùng TypeScript (`.ts`, `.tsx`)**.
- **Styling & Icons:** Tailwind CSS, `lucide-react`, `react-router-dom`.
- **Phạm vi module của tôi:** `AUTH-01` (Đăng nhập), `A-07` (Audit Log - đã xong làm chuẩn), `P-07` (Thông báo - Phụ huynh), `T-06` (Thông báo - Giáo viên).

## 2. Kiến trúc tách file bắt buộc (Container / Presentational)
Mọi màn hình phải tách làm 2 file độc lập:
1. **`*Page.jsx` (Container — State & Logic):**
   - Quản lý toàn bộ state (`draftFilters`, `appliedFilters`, `items`, `selectedItem`, `isLoading`, `error`, `reloadTick`...).
   - Validate dữ liệu đầu vào phía client trước khi gọi service.
   - Gọi API qua tầng `services/*` kèm `AbortController` để hủy request cũ khi đổi bộ lọc hoặc unmount.
   - Chuẩn hóa và phân loại lỗi HTTP: `400` (`VALIDATION_ERROR` + mảng `fields`), `401` (gọi `clearSession()`), `403`, `404`, `500`/lỗi mạng (hiển thị nút Thử lại).
   - Không chứa JSX layout; chỉ render `<*View ... />` và truyền toàn bộ data + callback qua props.
2. **`*View.jsx` (Presentational — Pure UI):**
   - Chỉ nhận props để render giao diện Tailwind CSS + `lucide-react`.
   - Chỉ được giữ state UI cục bộ thuần túy (ví dụ: `isMobileNavOpen` đóng/mở drawer, toggle modal).
   - Không gọi API, không chứa logic validate nghiệp vụ.
- **File tham chiếu chuẩn:** `AuditLogsPage.jsx` và `AuditLogsView.jsx` (màn `A-07`).

## 3. Quy chuẩn Code & Tài liệu
- **Bảo toàn logic có sẵn:** Khi chuyển đổi một file logic thô sang cặp `*Page.jsx` + `*View.jsx`, giữ nguyên 100% tên biến state, hàm xử lý, service imports và utils có sẵn (như `formatUtcToVietnamDateTime`, `normalizePositiveIntegerId`).
- **Khớp dữ liệu thật:** Đối chiếu trực tiếp DTO/Controller trong `backend/` trước khi render field; không tự bịa field hoặc cột bảng không tồn tại trong API.

## 4. Design System & Responsive (3 mốc)
- **Bảng màu:** Navy chủ đạo `#1E3A8A` (Sidebar/Topbar), Blue `#2563EB` (nút Primary, trạng thái active, hover `#1D4ED8`), nền trang `#F8FAFC`, card nền trắng viền `border-slate-200`. Phân tách rõ ràng giữa vùng điều khiển tương tác và dữ liệu tĩnh.
- **Kích thước & Lưới 4px:**
  - Input / Select / Button chuẩn cao `44px` (`h-11`), bo góc `8px` (`rounded-lg`).
  - Card / Modal bo góc `12px` (`rounded-xl`).
  - Nút Icon vuông `40×40px` (`h-10 w-10`).
- **5 nhóm nút chuẩn:** Primary (`bg-[#2563EB] text-white`), Secondary (`border-slate-300 bg-white text-slate-700`), Destructive (đỏ đậm hoặc đỏ nhạt `bg-red-500/15 border-red-400/30`), Icon (`40×40px`), Text Link.
- **Responsive:**
  - **Desktop (`≥1024px` / `lg:`):** Sidebar cố định bên trái rộng `228px` (`w-[228px]`), nội dung chính `lg:pl-[228px]`.
  - **Tablet (`768–1023px` / `md:`) & Mobile (`<768px`):** Sticky Top bar cao `64px` (`h-16`) + Drawer trượt ngang có backdrop và hỗ trợ phím `Esc`. Bảng dữ liệu bọc `overflow-x-auto` và ghim cứng cột đầu tiên (`sticky left-0`).
- **Dọn lỗi prototype:** Tuyệt đối loại bỏ mọi chữ/nút giả lập như *"Điền dữ liệu mẫu"*, *"Dữ liệu minh họa từ seed"*; thống nhất sidebar theo từng vai trò (`ADMIN`, `TEACHER`, `PARENT`).