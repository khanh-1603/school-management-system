# Hướng dẫn sử dụng Hệ thống Màn hình Trạng thái & Lỗi (`systemStatus.md`)

Tài liệu này hướng dẫn các agent và lập trình viên cách sử dụng bộ component trạng thái dùng chung trong `frontend/src/components/status/`.

## 1. Import tập trung

```jsx
import {
  StatusStateCard,
  ForbiddenScreen,
  NetworkErrorScreen,
  LoadingStateScreen,
  EmptyStateScreen,
} from '../components/status';
```

*(Điều chỉnh đường dẫn tương đối tùy theo vị trí file, ví dụ `../../components/status` nếu ở trong `src/pages/admin/`.)*

---

## 2. Danh sách Component & Props

### 2.1. `LoadingStateScreen` (`S-LOADING`)
Hiển thị skeleton cho tiêu đề, bộ lọc, KPI tóm tắt và bảng dữ liệu (`aria-busy="true"`).

| Prop | Kiểu | Mặc định | Mô tả |
| --- | --- | --- | --- |
| `title` | `string` | `'Kết quả học tập'` | Tiêu đề trang |
| `description` | `string` | `'Đang đồng bộ bảng điểm học kỳ hiện tại...'` | Mô tả ngắn |
| `statusLabel` | `string` | `'Đang tải dữ liệu'` | Nhãn trên pill trạng thái |
| `columns` | `string[]` | `['Môn học', 'TX1', 'TX2', 'Giữa kỳ', 'Cuối kỳ', 'Tổng kết']` | Danh sách cột của bảng skeleton |
| `rowsCount` | `number` | `4` | Số dòng skeleton |
| `showFilters` | `boolean` | `true` | Hiện/ẩn khối skeleton bộ lọc |
| `showKpis` | `boolean` | `true` | Hiện/ẩn khối skeleton KPI |
| `showTable` | `boolean` | `true` | Hiện/ẩn khối skeleton bảng |
| `className` | `string` | `''` | Class CSS bổ sung |

**Ví dụ:**
```jsx
if (loading) {
  return (
    <LoadingStateScreen
      title="Nhật ký kiểm toán"
      description="Đang tải dữ liệu nhật ký hệ thống..."
      columns={['Người thực hiện', 'Hành động', 'Đối tượng', 'ID đối tượng', 'Thời điểm', 'Thao tác']}
      rowsCount={5}
      showKpis={false}
    />
  );
}
```

---

### 2.2. `NetworkErrorScreen` (`S-NETWORK`)
Hiển thị thẻ lỗi kết nối / timeout (`ERR_NETWORK · TIMEOUT`) với 2 nút hành động.

| Prop | Kiểu | Mặc định | Mô tả |
| --- | --- | --- | --- |
| `onRetry` | `() => void` | — | Callback khi bấm **"Thử lại"** |
| `onGoHome` | `() => void` | — | Callback khi bấm **"Quay về trang chính"** |
| `className` | `string` | `''` | Class CSS bổ sung |

**Ví dụ:**
```jsx
if (error?.kind === 'network' || error?.kind === 'server') {
  return (
    <NetworkErrorScreen
      onRetry={handleReload}
      onGoHome={() => navigate('/')}
    />
  );
}
```

---

### 2.3. `ForbiddenScreen` (`S-403`)
Hiển thị thẻ lỗi không có quyền truy cập (`HTTP 403 · Forbidden`).

| Prop | Kiểu | Mặc định | Mô tả |
| --- | --- | --- | --- |
| `userRole` | `string` | `'Phụ huynh'` | Vai trò hiện tại |
| `userName` | `string` | `'Nguyễn Văn Hùng'` | Tên người dùng hiện tại |
| `targetArea` | `string` | `'Quản trị hệ thống'` | Khu vực bị từ chối truy cập |
| `onGoHome` | `() => void` | — | Callback nút **"Quay về trang chính"** |
| `onSwitchAccount` | `() => void` | — | Callback nút **"Đổi tài khoản"** |
| `className` | `string` | `''` | Class CSS bổ sung |

---

### 2.4. `EmptyStateScreen` (`S-EMPTY`)
Hiển thị trạng thái không có dữ liệu, có thể bật/tắt thanh bộ lọc tích hợp.

| Prop | Kiểu | Mặc định | Mô tả |
| --- | --- | --- | --- |
| `title` | `string` | `'Kết quả học tập'` | Tiêu đề trang |
| `description` | `string` | `'Theo dõi điểm thành phần và tổng kết theo từng học kỳ.'` | Mô tả trang |
| `showFilters` | `boolean` | `true` | Đặt `false` nếu trang đã có bộ lọc riêng |
| `emptyTitle` | `string` | `'Chưa có dữ liệu điểm trong học kỳ này'` | Tiêu đề thẻ trống |
| `emptyDescription` | `string` | *(tự sinh theo học sinh/học kỳ)* | Mô tả chi tiết |
| `primaryActionLabel` | `string` | `'Xem học kỳ trước'` | Nhãn nút chính |
| `secondaryActionLabel` | `string` | `'Tải lại'` | Nhãn nút phụ |
| `onPrimaryAction` | `() => void` | — | Callback nút chính |
| `onReload` | `() => void` | — | Callback nút tải lại |
| `className` | `string` | `''` | Class CSS bổ sung |

---

### 2.5. `StatusStateCard` (Component nền)
Dùng khi cần tùy biến hoàn toàn `variant` (`'danger' | 'warning' | 'info' | 'neutral'`), `icon`, `badge`, `title`, `description`, `primaryAction`, `secondaryAction`.
