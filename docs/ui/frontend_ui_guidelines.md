# Hướng dẫn chuẩn phát triển UI Frontend (`frontend_ui_guidelines.md`)

Tài liệu này quy định cấu trúc thư mục, phân chia trách nhiệm và quy chuẩn giao diện để các thành viên / AI agent triển khai đồng bộ các màn hình trong phân hệ `PARENT`, `TEACHER`, `ADMIN`.

---

## 1. Quy tắc vàng về Khung Layout (`Layout` vs `Page`)

1. **Chỉ tập trung vào nội dung bên trong `<main>`:**
   - Toàn bộ ứng dụng sau đăng nhập đã được bọc bởi `ParentLayout`, `TeacherLayout`, hoặc `AdminLayout`.
   - Các layout này đã chứa sẵn `SidebarMenu`, `AppHeader`, `AppFooter` và render trang con thông qua `<Outlet context={...} />`.
   - **Tuyệt đối không** tự tạo lại `<aside>`, `<header>`, `<footer>` hay thanh menu chuyển hướng bên trong các file màn hình (`pages/...`).
2. **Không tự ý sửa component dùng chung:**
   - Các file trong `src/components/` (`SidebarMenu.jsx`, `AppHeader.jsx`, `AppFooter.jsx`) và `src/components/status/` là thành phần dùng chung toàn dự án.
   - Nếu cần thay đổi cấu trúc hoặc giao diện của nhóm component này, **bắt buộc phải thống nhất với cả nhóm trước khi sửa**.

---

## 2. Kiến trúc 2 file cho mỗi màn hình

Mỗi màn hình đặt trong `src/pages/{role}/` (`parent`, `teacher`, `admin`) và chia làm **2 file**:

| File | Vai trò | Quy tắc |
| :--- | :--- | :--- |
| `{TenManHinh}Page.jsx` | **Container (Logic & State)** | - Nhận ngữ cảnh chung từ layout qua `useOutletContext()`.<br>- Quản lý state cục bộ, form nháp, validation, gọi service API kèm `AbortController`.<br>- Không chứa mã JSX dàn trang phức tạp; chỉ truyền props xuống `*View.jsx`. |
| `{TenManHinh}View.jsx` | **Presentational (UI thuần)** | - Nhận toàn bộ dữ liệu và callback qua `props`.<br>- Không gọi API trực tiếp.<br>- Xử lý hiển thị các trạng thái loading, empty, error qua `src/components/status`. |

> **Lưu ý phong cách code:** Dự án dùng React + JavaScript (không dùng TypeScript) và **không viết JSDoc** trong các file UI.

---

## 3. Chia sẻ ngữ cảnh qua `useOutletContext` & URL Query

Để giữ nguyên đối tượng đang chọn (học sinh đang xem của phụ huynh, hoặc lớp/môn đang dạy của giáo viên) khi chuyển tab hoặc tải lại trang (`F5`):

1. **Đọc ngữ cảnh từ Layout:**
   ```jsx
   import { useOutletContext } from 'react-router-dom';

   export default function TeacherGradesPage() {
     const {
       assignments,
       classes,
       selectedClass,
       onSelectClass,
       onSwitchAccount,
     } = useOutletContext();
     // ...
   }
   ```
2. **Đồng bộ trên URL (`useSearchParams`):**
   - Dùng query string như `?classId=...&subjectId=...` (với Giáo viên) hoặc `?studentId=...` (với Phụ huynh).
   - Khi người dùng đổi lớp/con ở dropdown trên trang, gọi callback từ `outletContext` (ví dụ `onSelectClass`) để cập nhật URL đồng bộ với toàn bộ menu trên Sidebar.
   - Khi chuyển trang bằng `navigate(...)` từ một màn hình (ví dụ bấm nút *Sổ điểm* tại một dòng ở `T-01`), truyền kèm query tương ứng:
     ```jsx
     navigate(`/teacher/grades?classId=${item.classId}&subjectId=${item.subjectId}`);
     ```
3. **Chống race condition khi đổi ngữ cảnh:**
   - Luôn dùng `AbortController` trong `useEffect` khi gọi API `GET` để hủy request cũ nếu người dùng đổi lớp/học kỳ liên tục.
   - Reset toàn bộ state nháp và thông báo lỗi cũ ngay khi `classId`, `subjectId`, `term` hoặc `schoolYear` thay đổi.

---

## 4. Xử lý Trạng thái & Lỗi chuẩn (`src/components/status`)

Không tự vẽ khung loading hay màn hình lỗi rời rạc. Import trực tiếp từ `../../components/status`:

```jsx
import {
  EmptyStateScreen,
  ForbiddenScreen,
  LoadingStateScreen,
  NetworkErrorScreen,
  StatusStateCard,
} from '../../components/status';
```

| Tình huống API / Nghiệp vụ | Component sử dụng | Ghi chú triển khai |
| :--- | :--- | :--- |
| Đang tải dữ liệu lần đầu (`isLoading`) | `<LoadingStateScreen ... />` | Truyền `title`, `description`, `columns`, `rowsCount`, `showKpis={false}` nếu trang không có thẻ KPI. |
| API trả danh sách rỗng (`items.length === 0`) | `<EmptyStateScreen ... />` | Truyền `showFilters={false}` nếu trang đã tự render thanh bộ lọc riêng bên trên. |
| Lỗi `403 FORBIDDEN` hoặc sai quyền truy cập | `<ForbiddenScreen ... />` | Truyền `userRole`, `userName`, `targetArea`, `onGoHome`, `onSwitchAccount`. |
| Lỗi `404 NOT_FOUND` (tài nguyên không tồn tại / ngoài phạm vi) | `<StatusStateCard variant="warning" ... />` | Dùng icon `<svg>` truyền vào prop `icon`, kèm nút quay về trang chính. |
| Lỗi mạng hoặc `500 INTERNAL_ERROR` | `<NetworkErrorScreen ... />` | Truyền `onRetry` và `onGoHome`. |
| Lỗi `400 VALIDATION_ERROR` hoặc `409 CONFLICT` | Hiển thị tại form / ô nhập liệu | Giữ nguyên dữ liệu nháp người dùng đã nhập; với `409`, tải lại trạng thái mới nhất sau khi báo lỗi. |
| Lỗi `401 UNAUTHENTICATED` | Gọi `clearSession()` từ `AuthContext` | Đưa người dùng về `/login` và xóa dữ liệu phiên cũ. |

Tham khảo thêm ở `docs/ui/systemStatus.md`.

---

## 5. Quy chuẩn Giao diện, Nút bấm & Cỡ chữ

### 5.1. Phân cấp nút bấm
- **Nút hành động chính (Primary):** Chỉ dùng cho 1 hành động chính của màn hình/form (ví dụ: *Lưu thay đổi*, *Áp dụng lọc*, *Đăng thông báo*).
  ```text
  h-control-height px-5 rounded bg-primary-blue hover:bg-primary-blue-hover text-on-primary-blue font-body text-body-strong inline-flex items-center justify-center gap-2 transition-colors duration-state-change cursor-pointer
  ```
- **Nút hành động phụ (Secondary):** Dùng cho các nút còn lại (*Hủy*, *Xóa lọc*, *Tải lại*, *Chi tiết*, *Đóng*). Nền xanh nhạt, viền rõ, chữ tối màu:
  ```text
  h-control-height px-5 rounded bg-soft-blue text-text-primary border border-border-strong hover:bg-primary-blue/15 font-body text-body-strong inline-flex items-center justify-center gap-2 transition-colors duration-state-change cursor-pointer
  ```
- **Nút đóng hộp thoại (`×`):** Kích thước cố định `w-10 h-10 rounded`.

### 5.2. Banner thông báo phản hồi
- Thông báo thành công / lưu dữ liệu xong dùng tông xanh dương thông tin (`info-soft`):
  ```text
  bg-info-soft border border-info/30 text-on-info-soft rounded-md px-4 py-3
  ```
- Thông báo lỗi toàn form dùng tông đỏ (`danger-soft`):
  ```text
  bg-danger-soft border border-danger/30 text-on-danger-soft rounded-md px-4 py-3
  ```

### 5.3. Quy tắc Icon & Dữ liệu
- **Icon:** Dùng Font Material Symbols Outlined (`<span className="material-symbols-outlined">...</span>`) hoặc thẻ `<svg>` trực tiếp. Lưu ý prop `icon` của `StatusStateCard` nhận **React node (`<svg>`)**, không truyền chuỗi tên icon.
- **Số liệu & Mã:** Các cột ID, mã học sinh, điểm số, ngày giờ dùng font `font-mono text-mono-sm tabular-nums` để thẳng hàng.
- **Ngày giờ:** Ngày nghiệp vụ giữ nguyên `YYYY-MM-DD` khi gửi API (hiển thị `DD/MM/YYYY`); timestamp ISO 8601 UTC chuyển sang giờ Việt Nam (`Asia/Ho_Chi_Minh`).

---

## 6. Checklist trước khi hoàn thành một màn hình

- [ ] Đã tách đủ 2 file `{Name}Page.jsx` và `{Name}View.jsx`, không lặp lại Header/Sidebar/Footer.
- [ ] Đã dùng `useOutletContext()` và giữ đồng bộ query parameter trên URL.
- [ ] Đã có `AbortController` cho mọi request `GET` khi đổi bộ lọc / tham số.
- [ ] Đã khóa nút bấm (`disabled`) khi đang gửi request ghi (`POST`, `PUT`, `PATCH`, `DELETE`).
- [ ] Đã xử lý đủ 4 trạng thái qua `components/status`: Loading, Empty, Forbidden/NotFound, Network/Server Error.
- [ ] Không tính toán hoặc suy diễn thêm dữ liệu ngoài API contract đã chốt (ví dụ: không tự tính điểm trung bình ở bảng điểm).