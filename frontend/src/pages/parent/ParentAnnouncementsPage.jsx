import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../app/AuthContext';
import { listClassAnnouncements } from '../../services/announcementService';
import { formatUtcToVietnamDateTime } from '../../utils/dateTime';
import { normalizePositiveIntegerId } from '../../utils/id';

/**
 * Bản ghi thông báo lớp trả về từ `GET /api/classes/:id/announcements`.
 *
 * @typedef {object} ClassAnnouncementItem
 * @property {string} id Mã định danh thông báo.
 * @property {string} title Tiêu đề thông báo.
 * @property {string} content Nội dung chi tiết của thông báo.
 * @property {string} createdAt Thời điểm đăng dạng ISO 8601 UTC.
 */

/**
 * Trạng thái lỗi chuẩn hóa cho trang P-07.
 *
 * @typedef {object} AnnouncementPageError
 * @property {'validation' | 'forbidden' | 'not_found' | 'server'} kind Phân loại lỗi để hiển thị đúng thông báo và nút hành động.
 * @property {string} message Thông báo lỗi hiển thị cho người dùng.
 */

/**
 * Props tùy chọn cho màn hình P-07.
 * Khi hoàn thiện API `GET /api/students` và ngữ cảnh chọn con, chỉ cần truyền
 * `classId` (từ `student.class.id`) vào component này; bộ nhập `classId` tạm sẽ tự ẩn.
 *
 * @typedef {object} ParentAnnouncementsPageProps
 * @property {string | number | null} [classId] ID lớp của học sinh đang chọn từ context/parent layout.
 * @property {string | null} [classLabel] Tên/nhãn lớp hiển thị kèm (ví dụ `AT20A`).
 */

/**
 * Màn hình `P-07 · Thông báo lớp` (`/parent/announcements`) dành cho vai trò `PARENT`.
 *
 * Tính năng:
 * - Gọi `GET /api/classes/:id/announcements` theo `classId` hợp lệ; bỏ qua nếu thiếu ID.
 * - Khi chưa có prop `classId` từ context chọn con, hiển thị ô nhập `classId` tạm để test trực tiếp với DB seed.
 * - Đổi lớp tự xóa dữ liệu lớp cũ, đóng chi tiết cũ và dùng `AbortController` để ngăn response đến muộn ghi đè.
 * - Mở/đóng `content` hoàn toàn local từ dòng đã tải, không gọi API phụ hay đánh dấu đã đọc.
 * - Xử lý lỗi theo `error.code`: `400`, `401` (`clearSession()`), `403`, `404`, `500`/`502`/mạng (có nút Thử lại).
 *
 * @param {ParentAnnouncementsPageProps} props Thuộc tính truyền từ layout hoặc router.
 * @returns {import('react').JSX.Element} Giao diện khung HTML thô của trang thông báo lớp cho phụ huynh.
 */
export default function ParentAnnouncementsPage({
  classId: externalClassId = null,
  classLabel = null,
}) {
  const { user, logout, clearSession } = useAuth();

  const hasExternalClassId = externalClassId !== null && externalClassId !== undefined;
  const externalIdCheck = normalizePositiveIntegerId(externalClassId);

  /** Giá trị đang nhập ở ô `classId` tạm thời (chỉ dùng khi chưa có context chọn con). */
  const [draftClassId, setDraftClassId] = useState('');

  /** `classId` đã chốt từ form tạm thời để gọi API. */
  const [manualClassId, setManualClassId] = useState('');

  /** Trạng thái lỗi của ô nhập `classId` tạm thời (chỉ dùng khi chưa có context chọn con).*/
  const [inputError, setInputError] = useState(null);

  /** Bộ đếm ép tải lại khi người dùng bấm Thử lại hoặc chọn lại cùng `classId`. */
  const [reloadTick, setReloadTick] = useState(0);

  /** @type {[ClassAnnouncementItem[], import('react').Dispatch<import('react').SetStateAction<ClassAnnouncementItem[]>>]} */
  const [items, setItems] = useState([]);

  /** @type {[ClassAnnouncementItem | null, import('react').Dispatch<import('react').SetStateAction<ClassAnnouncementItem | null>>]} */
  const [selectedAnnouncement, setSelectedAnnouncement] = useState(null);

  const [isLoading, setIsLoading] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  /** @type {[AnnouncementPageError | null, import('react').Dispatch<import('react').SetStateAction<AnnouncementPageError | null>>]} */
  const [error, setError] = useState(null);

  const activeClassId = hasExternalClassId
  ? externalIdCheck.isValid
    ? externalIdCheck.value
    : ''
  : manualClassId;

  useEffect(() => {
    // Đổi lớp hoặc chưa chọn lớp phải xóa sạch ngữ cảnh lớp cũ ngay lập tức.
    setItems([]);
    setSelectedAnnouncement(null);
    setError(null);

    // Trường hợp prop classId từ ngoài truyền vào không rỗng nhưng sai định dạng.
    if (hasExternalClassId && !externalIdCheck.isEmpty && !externalIdCheck.isValid) {
        setIsLoading(false);
        setError({
        kind: 'validation',
        message: 'ID lớp (classId) phải là số nguyên dương.',
        });
        return undefined;
    }

    if (activeClassId === '') {
      setIsLoading(false);
      return undefined;
    }

    const controller = new AbortController();

    async function fetchAnnouncements() {
      setIsLoading(true);

      try {
        const data = await listClassAnnouncements(activeClassId, {
          signal: controller.signal,
        });

        if (controller.signal.aborted) {
          return;
        }

        const nextItems = Array.isArray(data?.items) ? data.items : [];
        setItems(nextItems);
      } catch (err) {
        if (controller.signal.aborted || err?.name === 'AbortError') {
          return;
        }

        const code = err?.code;
        const status = err?.status;

        setItems([]);
        setSelectedAnnouncement(null);

        if (code === 'UNAUTHENTICATED' || status === 401) {
          clearSession();
          return;
        }

        if (code === 'FORBIDDEN' || status === 403) {
          setError({
            kind: 'forbidden',
            message: err?.message || 'Bạn không có quyền xem thông báo của lớp này.',
          });
          return;
        }

        if (code === 'NOT_FOUND' || status === 404) {
          setError({
            kind: 'not_found',
            message:
              err?.message ||
              'Không tìm thấy lớp hoặc tài khoản không có học sinh liên kết trong lớp này.',
          });
          return;
        }

        if (code === 'VALIDATION_ERROR' || status === 400) {
          setError({
            kind: 'validation',
            message: err?.message || 'ID lớp không hợp lệ.',
          });
          return;
        }

        setError({
          kind: 'server',
          message:
            status === 502 || status === 503 || status === 504
              ? 'Không kết nối được tới máy chủ backend. Vui lòng thử lại.'
              : err?.message || 'Không tải được thông báo lớp. Vui lòng thử lại.',
        });
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      }
    }

    fetchAnnouncements();

    return () => {
      controller.abort();
    };
  }, [activeClassId, reloadTick, hasExternalClassId, externalIdCheck.isEmpty, externalIdCheck.isValid, clearSession]);

  /**
   * Xử lý submit form nhập `classId` tạm thời để tải thông báo lớp.
   *
   * @param {import('react').SyntheticEvent<HTMLFormElement>} event Sự kiện submit form.
   * @returns {void}
   */
  function handleSelectClassSubmit(event) {
    event.preventDefault();

    const parsed = normalizePositiveIntegerId(draftClassId);
    if (parsed.isEmpty) {
        setInputError('Vui lòng nhập ID lớp (ví dụ: 2) để xem thông báo.');
        return;
    }

    if (!parsed.isValid) {
        setInputError('ID lớp (classId) phải là số nguyên dương hợp lệ.');
        return;
    }

    setInputError(null);
    setDraftClassId(parsed.value);
    setManualClassId(parsed.value);
    setReloadTick((prev) => prev + 1);
  }

  /**
   * Xóa lựa chọn lớp tạm thời và dọn sạch danh sách thông báo đang hiển thị.
   *
   * @returns {void}
   */
  function handleClearClassSelection() {
    setDraftClassId('');
    setManualClassId('');
    setInputError(null);
    setItems([]);
    setSelectedAnnouncement(null);
    setError(null);
  }

  /**
   * Gọi lại `GET /api/classes/:id/announcements` cho lớp hiện đang chọn.
   *
   * @returns {void}
   */
  function handleRetry() {
    if (activeClassId === '') {
      return;
    }
    setReloadTick((prev) => prev + 1);
  }

  /**
   * Bật hoặc tắt phần chi tiết nội dung thông báo hoàn toàn local.
   *
   * @param {ClassAnnouncementItem} item Bản ghi thông báo người dùng vừa bấm.
   * @returns {void}
   */
  function handleToggleDetail(item) {
    setSelectedAnnouncement((prev) => (prev?.id === item.id ? null : item));
  }

  /**
   * Đăng xuất khỏi phiên hiện tại.
   *
   * @returns {Promise<void>}
   */
  async function handleLogout() {
    if (isLoggingOut) {
      return;
    }

    setIsLoggingOut(true);
    try {
      await logout();
    } catch (err) {
      setError({
        kind: 'server',
        message: err?.message || 'Chưa xác nhận được đăng xuất. Vui lòng thử lại.',
      });
    } finally {
      setIsLoggingOut(false);
    }
  }

  return (
    <main>
      {/* Thanh điều hướng tạm (sẽ tách sang ParentLayout khi nhóm chốt giao diện) */}
      <header>
        <nav aria-label="Điều hướng phụ huynh tạm thời">
          <Link to="/parent/students">Trang chủ Phụ huynh (placeholder)</Link>
          {' | '}
          <strong>Thông báo lớp (P-07)</strong>
          {' | '}
          <span>
            {user?.fullName || 'Phụ huynh'} ({user?.role})
          </span>{' '}
          <button type="button" onClick={handleLogout} disabled={isLoggingOut}>
            {isLoggingOut ? 'Đang đăng xuất...' : 'Đăng xuất'}
          </button>
        </nav>
        <hr />
      </header>

      <h1>P-07 · Thông báo lớp</h1>

      {/* Bộ chọn classId tạm cho đến khi tích hợp danh sách con từ GET /api/students */}
      {!hasExternalClassId ? (
        <section aria-label="Chọn lớp tạm thời để kiểm thử">
          <h2>Chọn lớp (tạm thời)</h2>
          <p>
            Chưa có API danh sách học sinh liên kết từ đồng đội — nhập trực tiếp{' '}
            <code>classId</code> để test (ví dụ <code>2</code> theo DB seed).
          </p>

          <form onSubmit={handleSelectClassSubmit} noValidate>
            {inputError && (
            <p role="alert">
                <strong>Lỗi nhập liệu:</strong> {inputError}
            </p>
            )}
            <label htmlFor="parent-announcements-classId">ID lớp (classId): </label>
            <input
              id="parent-announcements-classId"
              name="classId"
              type="text"
              inputMode="numeric"
              value={draftClassId}
              onChange={(event) => setDraftClassId(event.target.value)}
              placeholder="Ví dụ: 2"
            />{' '}
            <button type="submit" disabled={isLoading}>
              Tải thông báo
            </button>{' '}
            <button
              type="button"
              onClick={handleClearClassSelection}
              disabled={isLoading && activeClassId === ''}
            >
              Xóa chọn
            </button>
          </form>
        </section>
      ) : (
        <section aria-label="Thông tin lớp đang xem">
          <p>
            <strong>Lớp đang xem:</strong> {classLabel || `ID ${activeClassId}`}
          </p>
        </section>
      )}

      <hr />

      {/* Vùng danh sách thông báo */}
      <section aria-label="Danh sách thông báo lớp">
        <h2>
          Danh sách thông báo
          {activeClassId ? ` — Lớp #${activeClassId}` : ''}
          {!isLoading && !error && activeClassId ? ` (${items.length})` : ''}
        </h2>

        {activeClassId === '' && !error && (
          <p>Chưa chọn lớp. Vui lòng nhập ID lớp để xem thông báo.</p>
        )}

        {isLoading && <p role="status">Đang tải thông báo...</p>}

        {!isLoading && error && (
          <div role="alert">
            <p>{error.message}</p>
            {error.kind === 'server' && activeClassId !== '' && (
              <button type="button" onClick={handleRetry}>
                Thử lại
              </button>
            )}
          </div>
        )}

        {!isLoading && !error && activeClassId !== '' && items.length === 0 && (
          <p>Lớp chưa có thông báo</p>
        )}

        {!isLoading && !error && items.length > 0 && (
          <table border="1" cellPadding="6" cellSpacing="0">
            <thead>
              <tr>
                <th>ID</th>
                <th>Tiêu đề</th>
                <th>Thời điểm đăng (giờ VN)</th>
                <th>Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {items.map((item) => {
                const isSelected = selectedAnnouncement?.id === item.id;
                return (
                  <tr key={item.id}>
                    <td>{item.id}</td>
                    <td>{item.title}</td>
                    <td title={item.createdAt || ''}>
                      {formatUtcToVietnamDateTime(item.createdAt)}
                    </td>
                    <td>
                      <button type="button" onClick={() => handleToggleDetail(item)}>
                        {isSelected ? 'Đóng nội dung' : 'Xem nội dung'}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </section>

      {/* Khung chi tiết nội dung thông báo (chỉ đọc, mở hoàn toàn local) */}
      {selectedAnnouncement && (
        <>
          <hr />
          <section aria-label="Chi tiết thông báo">
            <h2>{selectedAnnouncement.title}</h2>
            <p>
              <strong>Mã thông báo:</strong> #{selectedAnnouncement.id} |{' '}
              <strong>Thời điểm đăng (giờ VN):</strong>{' '}
              {formatUtcToVietnamDateTime(selectedAnnouncement.createdAt)}{' '}
              {selectedAnnouncement.createdAt ? `(UTC: ${selectedAnnouncement.createdAt})` : ''}
            </p>
            <p>
              <button type="button" onClick={() => setSelectedAnnouncement(null)}>
                Đóng nội dung
              </button>
            </p>
            <div style={{ whiteSpace: 'pre-wrap' }}>{selectedAnnouncement.content}</div>
          </section>
        </>
      )}
    </main>
  );
}