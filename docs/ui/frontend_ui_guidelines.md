# Hướng dẫn chuẩn phát triển UI Frontend (`frontend_ui_guidelines.md`)

Tài liệu này quy định kiến trúc thư mục, phân chia trách nhiệm, quy ước gọi API và quy chuẩn giao diện (bao gồm responsive trên Mobile S `320px`, Tablet `768px` và Laptop) để các thành viên / AI agent triển khai đồng bộ các màn hình trong phân hệ `PARENT`, `TEACHER`, `ADMIN`.

---

## 1. Quy tắc vàng về Khung Layout (`Layout` vs `Page`)

1. **Chỉ tập trung vào nội dung bên trong `<main>`:**
   - Toàn bộ ứng dụng sau đăng nhập đã được bọc bởi `ParentLayout`, `TeacherLayout`, hoặc `AdminLayout`.
   - Các layout này đã chứa sẵn `SidebarMenu`, `AppHeader`, `AppFooter` và render trang con thông qua `<Outlet context={...} />`.
   - **Tuyệt đối không** tự tạo lại `<aside>`, `<header>`, `<footer>` hay thanh menu chuyển hướng bên trong các file màn hình (`src/pages/...`).
2. **Không tự ý sửa component/layout dùng chung khi chưa thống nhất:**
   - Các file trong `src/components/` (`SidebarMenu.jsx`, `AppHeader.jsx`, `AppFooter.jsx`, `UnsavedChangesModal.jsx`, `SearchableSelect.jsx`), `src/components/status/` và `src/layouts/` là thành phần dùng chung toàn dự án.
   - Nếu cần thay đổi cấu trúc hoặc giao diện của nhóm file này, **bắt buộc phải thống nhất với cả nhóm trước khi sửa**.

---

## 2. Kiến trúc Module & Giới hạn kích thước file (`< 200` dòng)

Mỗi màn hình đặt trong `src/pages/{role}/` (`parent`, `teacher`, `admin`) và tuân thủ nguyên tắc **tách biệt Logic và Giao diện**:

| Thành phần | Đường dẫn mẫu | Vai trò & Quy tắc |
| :--- | :--- | :--- |
| **Container (Điều phối)** | `{TenManHinh}Page.jsx` | - Nhận ngữ cảnh chung từ layout qua `useOutletContext()` và đồng bộ URL.<br>- Kết nối các hook dữ liệu/hành động và truyền props xuống `*View.jsx`.<br>- Không chứa mã JSX dàn trang phức tạp. |
| **Presentational (UI thuần)** | `{TenManHinh}View.jsx` | - Nhận toàn bộ dữ liệu và callback qua `props`.<br>- Không gọi API trực tiếp.<br>- Xử lý hiển thị trạng thái loading, empty, error qua `src/components/status`. |
| **Modal tách riêng (khi có CRUD)** | `{Feature}Modals.jsx` | - Tách riêng modal Tạo/Sửa/Xóa khỏi `*View.jsx` để giữ file gọn gàng, dễ bảo trì. |
| **Hooks & Helpers (khi màn hình phức tạp)** | `src/pages/{role}/{feature}/`<br>`use{Feature}Data.js`<br>`use{Feature}Actions.js`<br>`{feature}Helpers.js` | - Khi `Page.jsx` vượt quá **~200 dòng**, tách riêng hook tải dữ liệu (`Data`), hook xử lý form/mutation (`Actions`) và hàm thuần túy (`Helpers`).<br>- **Không** tạo hook wrapper trung gian chỉ để bọc lại 1–2 hook con rồi gọi 1 dòng trong `Page.jsx`. |

> **Phong cách code:** Dự án dùng React 19 + Vite + JavaScript thuần (không TypeScript) và **không viết JSDoc** trong các file frontend mới.

---

## 3. Quy chuẩn Gọi API (`src/services/*.js`) & Xử lý ID

1. **Quy tắc gọi `api` client (`api.get`, `api.post`, `api.put`, `api.patch`, `api.delete`):**
   - Đường dẫn **không** có tiền tố `/api` (ví dụ: `'/admin/users'`, `'/classes'`, `'/grades'`).
   - Với các request ghi (`POST`, `PUT`, `PATCH`), truyền **trực tiếp object payload** ở tham số thứ 2 và `{ signal }` ở tham số thứ 3. **Tuyệt đối không bọc thừa `{ body: payload }`**:
     ```js
     // ĐÚNG
     const data = await api.put('/grades', payload, { signal });

     // SAI (Backend sẽ nhận toàn bộ trường là null -> lỗi 400)
     const data = await api.put('/grades', { body: payload, signal });
     ```
2. **Chuẩn hóa ID số nguyên dương (`src/utils/ids.js`):**
   - Dùng duy nhất `src/utils/ids.js` để kiểm tra và chuẩn hóa ID (chặn số `0` ở đầu, giới hạn khoảng số an toàn). **Không tự viết lại hàm parse ID ở file khác.**
   - `parseId(raw)` trả về `{ value, isEmpty, isValid }` — dùng cho ô input lọc tùy chọn (cho phép rỗng).
   - `getValidId(raw)` trả về chuỗi ID hợp lệ hoặc `''` — dùng để đọc `searchParams` / `outletContext`.

---

## 4. Chia sẻ ngữ cảnh, Chống Race Condition & Chống Nháy Màn Hình

### 4.1. Đồng bộ `useOutletContext` & URL Query (`useSearchParams`)
- Đọc ngữ cảnh chung từ Layout qua `useOutletContext()` và đồng bộ lên query string (`?classId=...&subjectId=...` hoặc `?studentId=...`) để giữ nguyên trạng thái khi chuyển tab hoặc tải lại trang (`F5`).
- Luôn dùng `AbortController` trong `useEffect` khi gọi API `GET` để hủy request cũ nếu người dùng đổi bộ lọc liên tục.

### 4.2. Chống nháy màn hình khi đổi bộ lọc / phân trang (Anti-Flicker)
Không bật màn hình skeleton toàn trang (`<LoadingStateScreen />`) mỗi lần người dùng đổi dropdown lọc hoặc chuyển trang bảng. Dùng `hasLoadedOnceRef = useRef(false)` để tách làm 2 cờ:
- **`isInitialLoading`:** Chỉ `true` ở lần tải đầu tiên $\rightarrow$ hiển thị `<LoadingStateScreen />`.
- **`isRefetching`:** `true` ở các lần đổi filter/search/page sau đó $\rightarrow$ giữ nguyên hàng bộ lọc và khung thẻ trên màn hình, khóa tạm control (`disabled={isRefetching}`) và làm mờ nhẹ vùng bảng (`opacity-60 pointer-events-none`) cho tới khi dữ liệu mới về.

---

## 5. Module & Component Dùng Chung

### 5.1. Danh sách module dùng chung đã có sẵn
- **`src/layouts/useLayoutLogout.js`:** Hook trả về `{ isLoggingOut, handleLogout, handleSwitchAccount }` dùng chung cho cả 3 layout.
- **`src/layouts/layoutErrorHandler.js`:** Hàm `handleLayoutFetchError(err, { signal, clearSession, setError, notFoundMessage })` xử lý lỗi fetch cấp layout.
- **`src/components/SearchableSelect.jsx`:** Dropdown cho phép gõ tìm kiếm không dấu trực tiếp bên trong ô chọn (`options = [{ value, label, sublabel, searchText? }]`, `value`, `onChange`, `placeholder`, `emptyOptionLabel`, `hasError`, `disabled`).
  - Hỗ trợ phím `↑`, `↓`, `Enter`, `Esc` và nút xóa nhanh `×` bên phải (xóa sạch lựa chọn và tự động `blur()` để không kẹt dấu nháy `|`).
  - **Hành vi chuẩn trên điện thoại (Touch):** Chạm lần 1 mở danh sách, hiện icon kính lúp + gợi ý `"Chạm để gõ tìm kiếm..."` mà chưa bật bàn phím che màn hình; chạm lần 2 vào ô mới bật bàn phím để nhập.
- **`src/components/UnsavedChangesModal.jsx`:** Modal xác nhận rời ngữ cảnh khi có dữ liệu chưa lưu (`isOpen`, `title`, `description`, `continueLabel`, `discardLabel`, `onContinue`, `onDiscard`, hỗ trợ phím `Esc` và click nền).
- **`src/utils/assignmentUtils.js`:** Hàm `groupAssignmentsByClass(items)` gộp danh sách phân công `(lớp, môn)` phẳng theo `classId`.
- **`src/constants/academicConstants.js`:** Chứa `SCORE_TYPES`, `TERMS` (`['HK1', 'HK2']`).

### 5.2. Bảng ánh xạ Trạng thái & Lỗi (`src/components/status`)
```jsx
import {
  EmptyStateScreen,
  ForbiddenScreen,
  LoadingStateScreen,
  NetworkErrorScreen,
  StatusStateCard,
} from '../../components/status';

```

| Tình huống API / Nghiệp vụ | Component / Hành động | Ghi chú triển khai |
| --- | --- | --- |
| Đang tải dữ liệu lần đầu (`isInitialLoading`) | `<LoadingStateScreen ... />` | Truyền `title`, `description`, `columns`, `rowsCount`, `showKpis={false}` nếu không có thẻ KPI. |
| Danh sách rỗng (`items.length === 0`) | `<EmptyStateScreen ... />` | Truyền `showFilters={false}` nếu trang đã tự render thanh bộ lọc riêng bên trên. |
| Lỗi `403 FORBIDDEN` | `<ForbiddenScreen ... />` | Truyền `userRole`, `userName`, `targetArea`, `onGoHome`, `onSwitchAccount` (trỏ về hành động logout về `/login`). |
| Lỗi `404 NOT_FOUND` | `<StatusStateCard variant="warning" ... />` | Prop `icon` nhận **React node (`<svg>`)**, không truyền chuỗi tên icon. |
| Lỗi mạng hoặc `500 INTERNAL_ERROR` | `<NetworkErrorScreen ... />` (khi tải trang)<br>

<br>hoặc Banner lỗi (khi submit) | Khi lỗi lúc lưu/gửi form, **giữ nguyên dữ liệu người dùng đã nhập** và hiện thông báo lỗi rõ ràng. |
| Lỗi `400 VALIDATION_ERROR` / `409 CONFLICT` | Hiển thị lỗi tại form / ô nhập liệu | Giữ nguyên dữ liệu nháp; với `409`, hiển thị khung cảnh báo rõ nguyên nhân trùng dữ liệu. |
| Lỗi `401 UNAUTHENTICATED` | Gọi `clearSession()` từ `AuthContext` | Đưa người dùng về `/login` và xóa dữ liệu phiên cũ. |

---

## 6. Quy chuẩn Theme (`index.css`), Padding & Responsive Mobile-First

### 6.1. Token & Cỡ chữ Responsive trong `src/index.css`

* **Màu cảnh báo đậm:** Đã khai báo `--color-danger-strong: #DC2626` trong `@theme` để dùng cho `text-danger-strong`, `border-danger-strong`.
* **Chiều cao control (`h-control-height`):** Tự động co giãn theo màn hình — **`38px`** trên điện thoại (`< 640px`) và **`44px`** từ Tablet/Laptop (`>= 640px`).
* **Cỡ chữ Typography (`@layer utilities`):** Đã chia sẵn 3 mốc (`< 375px` Mobile S, `375px–639px` Mobile M/L, `>= 640px` Tablet/Laptop). Chỉ cần dùng đúng các class chuẩn (`text-headline-lg`, `text-headline-md`, `text-title-md`, `text-body-md`, `text-body-strong`, `text-label-md`, `text-label-sm`), không tự ghi đè cỡ chữ `px` lẻ trên mobile.

### 6.2. Quy chuẩn Padding & Khoảng cách (`Layout` & `Section`)

Để giao diện không bị chật chội hay mất lề trên Mobile S (`320px`), bắt buộc tuân thủ thống nhất các mức padding sau:

| Vị trí | Class chuẩn | Ghi chú |
| --- | --- | --- |
| **Khung `<main>` trong `*Layout.jsx**` | `flex-1 p-page-mobile lg:p-page-desktop flex flex-col gap-4 sm:gap-6` | Tự nhận `12px` (`< 375px`), `20px` (`>= 375px`) và `40px` (`>= 1024px`). |
| **Khung thẻ nội dung `<section>**` | `bg-surface border border-border rounded-md p-3.5 sm:p-6 flex flex-col gap-4 sm:gap-5` | **Không** viết cứng `p-6` hay `p-8` cho `<section>` chứa bảng/form chính. |
| **Ô tiêu đề & dữ liệu bảng (`<th>`, `<td>`)** | `px-3 py-2.5 sm:px-5 sm:py-3.5` | Giảm lề ngang trên điện thoại để hiển thị đủ 2 cột đầu mà không cắt cụt chữ. |

### 6.3. Nút bấm & Banner phản hồi

* **Nút hành động chính (Primary):** Chỉ dùng cho 1 hành động chính của màn hình/form (*Lưu điểm*, *Tạo tài khoản*, *Lưu phân công*):
```text
h-control-height px-5 rounded bg-primary-blue hover:bg-primary-blue-hover text-on-primary-blue font-body text-body-strong inline-flex items-center justify-center gap-2 transition-colors duration-state-change cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed

```


* **Nút hành động phụ (Secondary):** Dùng cho các nút còn lại (*Hủy*, *Xóa lọc*, *Tải lại*, *Chi tiết*, *Đóng*):
```text
h-control-height px-5 rounded bg-soft-blue text-text-primary border border-border-strong hover:bg-primary-blue/15 font-body text-body-strong inline-flex items-center justify-center gap-2 transition-colors duration-state-change cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed

```


* **Nút xóa / gỡ bỏ trên bảng (Danger Soft):**
```text
h-control-height px-4 rounded bg-danger-soft text-on-danger-soft border border-danger/30 hover:bg-danger/15 font-body text-body-strong transition-colors duration-state-change cursor-pointer

```


* **Nút xác nhận xóa / gỡ bỏ trong Modal (Danger Solid):**
```text
h-control-height px-5 rounded bg-red-600 text-white hover:bg-red-700 font-body text-body-strong transition-colors duration-state-change cursor-pointer disabled:opacity-50

```


* **Banner thông báo:**
* Thành công: `bg-success-soft border border-success/30 text-on-success-soft rounded px-4 py-3` (hoặc `info-soft` cho thông báo hệ thống).
* Cảnh báo: `bg-warning-soft border border-warning/40 text-on-warning-soft rounded px-4 py-3`.
* Lỗi: `bg-danger-soft border border-danger/30 text-on-danger-soft rounded px-4 py-3`.



### 6.4. Quy tắc Bảng (`<table>`)

* **Không dùng `font-mono` / `text-mono-sm` trong bảng.** Luôn dùng `font-body text-body-strong` (tên, tiêu đề chính) và `font-body text-body-md tabular-nums` (mã số, điểm số, ngày tháng).
* Bảng bọc trong `border border-border-strong rounded-md overflow-x-auto bg-surface`.
* Ghim cứng cột định danh đầu tiên từ Tablet trở lên bằng `md:sticky md:left-0 md:z-10` (kèm nền `bg-soft-blue` ở `<thead>` và `bg-surface group-hover:bg-background` ở `<tbody>`).

### 6.5. Quy tắc Dropdown, Thanh Bộ Lọc & Chống Tràn Ngang Tablet

* **Chọn đúng loại Dropdown:**
* Danh sách nhiều bản ghi cần tìm kiếm (Học sinh, Phụ huynh, Giáo viên, Lớp, Môn học): dùng `<SearchableSelect />`.
* Danh sách cố định ít lựa chọn (`2–4` mục như Trạng thái, Quan hệ `PARENT`/`GUARDIAN`, Học kỳ): dùng `<select>` thuần với `truncate whitespace-nowrap overflow-hidden`.


* **Chống tràn ngang trên Tablet (`md: 768px`):**
* Khi mở `SidebarMenu` (`~240px`), vùng nội dung Tablet chỉ rộng `~480px`. **Tuyệt đối không** đặt nhiều ô lọc có chiều rộng cứng (`sm:w-72`) nằm cạnh nhau khiến `<section>` phình to và làm trượt ngang cả trang (che khuất sidebar).
* Luôn dùng `flex-1 min-w-0 lg:max-w-xs` cho các ô lọc nằm ngang để tự co giãn vừa khít màn hình.



### 6.6. Quy tắc Modal Responsive (`320px` $\rightarrow$ Desktop) & Validate Form

* **Cấu trúc 3 phần (Header & Footer cố định):** Modal bọc ngoài dùng `max-h-[85vh] overflow-hidden flex flex-col`; tách Header (`shrink-0`), vùng nội dung giữa (`overflow-y-auto flex-1`) và Footer (`shrink-0`) để tiêu đề và nút đóng `×` không bao giờ bị trôi khuất trên màn hình thấp.
* **Lưới thông tin trong Modal:** Trên Mobile S (`320px`), các khối metadata phải bắt đầu từ `grid-cols-1 sm:grid-cols-2` (không chia `grid-cols-2` ngay từ `320px` vì chuỗi dài không dấu cách như `teaching_assignments` sẽ đè sang cột bên cạnh). Nhãn trạng thái trong header flex cần thêm `whitespace-nowrap shrink-0`.
* **Validate `onBlur`:** Kiểm tra hợp lệ và bật thông báo lỗi khi người dùng rời khỏi ô (`onBlur`) hoặc bấm Submit. Trong lúc đang gõ (`onChange`), không bật lỗi mới nhưng tắt viền đỏ ngay lập tức nếu ô đang lỗi được sửa lại đúng.
* **Ngày giờ:** Ngày nghiệp vụ gửi API định dạng `YYYY-MM-DD` (hiển thị `DD/MM/YYYY`); timestamp ISO 8601 UTC chuyển sang giờ Việt Nam (`Asia/Ho_Chi_Minh`).

---

## 7. Checklist trước khi hoàn thành một màn hình

* [ ] File tách gọn (`< 200` dòng/file), không lặp lại Header/Sidebar/Footer và không tạo hook wrapper trung gian thừa.
* [ ] Service gọi `api.*` không có `/api` và truyền trực tiếp payload (không bọc `{ body }`).
* [ ] Chuẩn hóa ID qua `src/utils/ids.js` (`getValidId` / `parseId`), đồng bộ `useOutletContext()` và URL query.
* [ ] Có `AbortController` cho request `GET` và tách `isInitialLoading` / `isRefetching` bằng `hasLoadedOnceRef` để chống nháy màn hình.
* [ ] Dùng đúng padding chuẩn (`p-3.5 sm:p-6` cho `<section>`, `px-3 py-2.5 sm:px-5 sm:py-3.5` cho bảng) và `flex-1 min-w-0` cho bộ lọc để không tràn ngang trên Tablet `768px` hay chật trên Mobile S `320px`.
* [ ] Dùng `<SearchableSelect />` cho danh sách lớn; bảng dùng `text-body-strong` / `text-body-md tabular-nums` (không dùng `font-mono`).
* [ ] Khóa nút bấm (`disabled`) khi đang gửi request ghi và xử lý đủ các trạng thái qua `components/status`.


## Quy ước bổ sung sau rà soát Admin (A-01 -> A-07)

### 1. Tìm kiếm phía Client (`src/utils/searchText.js`)
- Chỉ gọi API tải danh sách 1 lần (khi vào trang, đổi bộ lọc chính hoặc bấm `Tải lại`), lọc từ khóa trực tiếp trên mảng state ở FE, không debounce gọi lại API khi gõ tìm kiếm.
- Dùng `normalizeSearchText(value)` (`String(value ?? '').normalize('NFC').toLowerCase().trim()`): giữ nguyên dấu tiếng Việt, phân biệt rõ `d` và `đ`.

### 2. Component `SearchableSelect`
- Dùng chung `normalizeSearchText` từ `utils/searchText`.
- Mục chọn mặc định (`emptyOptionLabel`, ví dụ `Tất cả lớp`, `Tất cả học sinh`) phải có cùng padding (`px-3.5 py-4`), cỡ chữ (`font-body text-body-strong`) và icon `Check` (`text-primary-blue`) đồng bộ với các lựa chọn bên dưới.

### 3. Bố cục thanh công cụ (Toolbar) & Bộ lọc Responsive
- **1 ô tìm kiếm + 1 nút hành động (như A-03):** Nằm chung **1 hàng ngang** trên mọi thiết bị (`flex items-end justify-between gap-2 sm:gap-4`), ô input `flex-1 min-w-0`, nút `w-fit shrink-0`.
- **2 ô lọc + 1 nút hành động (như A-01, A-04, A-05, A-06):** Tách thành 2 `div` (`flex flex-col md:flex-row md:items-end justify-between gap-3`):
  - **Mobile (`< 768px`):** 2 hàng — hàng trên gồm 2 ô lọc nằm chung 1 dòng (chia đều `grid-cols-2` với 2 dropdown, hoặc tỷ lệ `flex-[2]` / `flex-[3]` khi có dropdown tên dài); hàng dưới là nút `w-fit` neo góc phải (`flex justify-end md:block shrink-0`).
  - **Tablet & Laptop (`>= 768px`, mốc `md`):** Tự xếp thẳng thành **1 hàng ngang**.
- **4 ô lọc (như A-07):** Mobile xếp **2 hàng** (`grid-cols-2`), từ Tablet (`md`) trở lên xếp **1 hàng ngang** (`md:grid-cols-4`).

### 4. Modal chi tiết trên Mobile
- Khối metadata chia 2 cột ngay từ mobile (`grid-cols-2`) để tiết kiệm chiều cao.
- Khối đối chiếu trước/sau (`oldValue` / `newValue`) xếp **1 hàng 2 cột** (`grid-cols-2`), dùng `break-words`, tiêu đề và badge trạng thái nằm cùng 1 hàng ngang (`flex-row items-center justify-between`).