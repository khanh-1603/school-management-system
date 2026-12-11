import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../app/AuthContext';
import {
  AUDIT_ACTION_VALUES,
  AUDIT_ENTITY_TYPE_VALUES,
} from '../../constants/audit';
import { listAuditLogs } from '../../services/auditService';
import { normalizePositiveIntegerId } from '../../utils/id';
import AuditLogsView from './AuditLogsView';

/**
 * Bản ghi nhật ký kiểm toán trả về từ `GET /api/admin/audit-logs`.
 *
 * @typedef {object} AuditLogItem
 * @property {string} id Mã định danh bản ghi nhật ký.
 * @property {string} actorId ID người dùng thực hiện thao tác.
 * @property {string | null} [studentId] ID học sinh liên quan nếu bản ghi thuộc nghiệp vụ học sinh.
 * @property {'CREATE' | 'UPDATE' | 'DELETE'} action Hành động ghi nhận.
 * @property {string} entityType Tên bảng bị tác động.
 * @property {string} entityId ID bản ghi bị tác động (kiểu TEXT, không phải enum).
 * @property {unknown} oldValue Giá trị trước khi thay đổi (JSON object, chuỗi JSON hoặc `null`).
 * @property {unknown} newValue Giá trị sau khi thay đổi (JSON object, chuỗi JSON hoặc `null`).
 * @property {string} createdAt Thời điểm tạo dạng ISO 8601 UTC.
 */

/**
 * Bộ lọc 4 trường hỗ trợ bởi `GET /api/admin/audit-logs`.
 *
 * @typedef {object} AuditLogFilters
 * @property {string} studentId Lọc theo ID học sinh (chuỗi số nguyên dương nếu nhập).
 * @property {string} action Lọc theo hành động (`CREATE`, `UPDATE`, `DELETE` hoặc rỗng).
 * @property {string} entityType Lọc theo tên bảng trong danh sách 11 bảng (hoặc rỗng).
 * @property {string} entityId Lọc theo ID đối tượng (TEXT tự nhập).
 */

/**
 * Trạng thái lỗi chuẩn hóa cho vùng hiển thị của trang A-07.
 *
 * @typedef {object} AuditPageError
 * @property {'validation' | 'forbidden' | 'not_found' | 'server'} kind Phân loại lỗi để quyết định màn hình trạng thái.
 * @property {string} message Thông báo lỗi hiển thị cho người dùng.
 * @property {Array<{ field: string, message: string }>} fields Danh sách lỗi chi tiết từng trường nếu backend trả về.
 */

/**
 * Giá trị mặc định (rỗng) của bộ lọc A-07.
 *
 * @readonly
 * @type {Readonly<AuditLogFilters>}
 */
const EMPTY_FILTERS = Object.freeze({
  studentId: '',
  action: '',
  entityType: '',
  entityId: '',
});

/**
 * Chuẩn hóa và kiểm tra hợp lệ bộ lọc phía client trước khi gọi API.
 * `studentId` cho phép để trống; nếu có nhập thì bỏ số `0` thừa ở đầu (`02` -> `2`).
 * `entityId` giữ nguyên kiểu `TEXT`, chỉ loại bỏ khoảng trắng hai đầu.
 * Backend vẫn là nguồn validate cuối cùng cho mọi tham số.
 *
 * @param {AuditLogFilters} rawFilters Giá trị đang nhập trong form lọc.
 * @returns {{ filters: AuditLogFilters | null, errorMessage: string | null }} Kết quả đã chuẩn hóa hoặc thông báo lỗi.
 */
function normalizeAndValidateFilters(rawFilters) {
  const studentIdCheck = normalizePositiveIntegerId(rawFilters.studentId);
  if (!studentIdCheck.isEmpty && !studentIdCheck.isValid) {
    return {
      filters: null,
      errorMessage: 'ID học sinh (studentId) phải là số nguyên dương hợp lệ.',
    };
  }

  const normalized = {
    studentId: studentIdCheck.isEmpty ? '' : studentIdCheck.value,
    action: rawFilters.action.trim(),
    entityType: rawFilters.entityType.trim(),
    entityId: rawFilters.entityId.trim(),
  };

  if (normalized.action !== '' && !AUDIT_ACTION_VALUES.includes(normalized.action)) {
    return {
      filters: null,
      errorMessage: 'Hành động (action) không hợp lệ.',
    };
  }

  if (normalized.entityType !== '' && !AUDIT_ENTITY_TYPE_VALUES.includes(normalized.entityType)) {
    return {
      filters: null,
      errorMessage: 'Loại đối tượng (entityType) không hợp lệ.',
    };
  }

  return {
    filters: normalized,
    errorMessage: null,
  };
}

/**
 * Container quản lý state và luồng dữ liệu cho màn hình `A-07 · Audit log` (`/admin/audit-logs`).
 *
 * Nhiệm vụ:
 * - Giữ toàn bộ state bộ lọc (`draftFilters`, `appliedFilters`), danh sách `items`, bản ghi đang xem `selectedLog`, trạng thái tải và lỗi.
 * - Gọi `listAuditLogs` kèm `AbortController` để hủy request cũ khi đổi bộ lọc hoặc rời trang.
 * - Phân loại mã lỗi `400`, `401` (`clearSession()`), `403`, `404`, `500`/lỗi mạng để điều phối sang các màn hình trạng thái trong `components/status`.
 *
 * @returns {import('react').JSX.Element} Component giao diện thuần đã gắn đầy đủ state và handler.
 */
export default function AuditLogsPage() {
  const navigate = useNavigate();
  const { user, logout, clearSession } = useAuth();

  /** @type {[AuditLogFilters, import('react').Dispatch<import('react').SetStateAction<AuditLogFilters>>]} */
  const [draftFilters, setDraftFilters] = useState({ ...EMPTY_FILTERS });

  /** @type {[AuditLogFilters, import('react').Dispatch<import('react').SetStateAction<AuditLogFilters>>]} */
  const [appliedFilters, setAppliedFilters] = useState({ ...EMPTY_FILTERS });

  /** Bộ đếm ép chạy lại effect khi bấm Thử lại hoặc Áp dụng lại cùng bộ lọc. */
  const [reloadTick, setReloadTick] = useState(0);

  /** @type {[AuditLogItem[], import('react').Dispatch<import('react').SetStateAction<AuditLogItem[]>>]} */
  const [items, setItems] = useState([]);

  const [isLoading, setIsLoading] = useState(true);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  /** @type {[AuditPageError | null, import('react').Dispatch<import('react').SetStateAction<AuditPageError | null>>]} */
  const [error, setError] = useState(null);

  /** @type {[AuditLogItem | null, import('react').Dispatch<import('react').SetStateAction<AuditLogItem | null>>]} */
  const [selectedLog, setSelectedLog] = useState(null);

  useEffect(() => {
    const controller = new AbortController();

    async function fetchAuditLogs() {
      setIsLoading(true);
      setError(null);
      setSelectedLog(null);

      try {
        const data = await listAuditLogs(appliedFilters, {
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

        if (code === 'UNAUTHENTICATED' || status === 401) {
          setItems([]);
          setSelectedLog(null);
          clearSession();
          return;
        }

        if (code === 'FORBIDDEN' || status === 403) {
          setItems([]);
          setSelectedLog(null);
          setError({
            kind: 'forbidden',
            message: err?.message || 'Bạn không có quyền xem nhật ký kiểm toán.',
            fields: [],
          });
          return;
        }

        if (code === 'NOT_FOUND' || status === 404) {
          setItems([]);
          setSelectedLog(null);
          setError({
            kind: 'not_found',
            message: err?.message || 'Không tìm thấy tài nguyên nhật ký kiểm toán.',
            fields: [],
          });
          return;
        }

        if (code === 'VALIDATION_ERROR' || status === 400) {
          setError({
            kind: 'validation',
            message: err?.message || 'Tham số bộ lọc không hợp lệ.',
            fields: Array.isArray(err?.fields) ? err.fields : [],
          });
          return;
        }

        setItems([]);
        setSelectedLog(null);
        setError({
          kind: 'server',
          message:
            status === 502 || status === 503 || status === 504
              ? 'Không kết nối được tới máy chủ backend. Vui lòng thử lại.'
              : err?.message || 'Không tải được nhật ký kiểm toán. Vui lòng thử lại.',
          fields: [],
        });
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      }
    }

    fetchAuditLogs();

    return () => {
      controller.abort();
    };
  }, [appliedFilters, reloadTick, clearSession]);

  /**
   * Cập nhật một trường trong state nháp của bộ lọc.
   *
   * @param {import('react').ChangeEvent<HTMLInputElement | HTMLSelectElement>} event Sự kiện thay đổi input/select.
   * @returns {void}
   */
  function handleFilterChange(event) {
    const { name, value } = event.target;
    setDraftFilters((prev) => ({
      ...prev,
      [name]: value,
    }));
  }

  /**
   * Xử lý submit form bộ lọc: validate nhẹ phía client rồi kích hoạt gọi API.
   *
   * @param {import('react').SyntheticEvent<HTMLFormElement>} event Sự kiện submit form.
   * @returns {void}
   */
  function handleApplyFilters(event) {
    event.preventDefault();

    const { filters, errorMessage } = normalizeAndValidateFilters(draftFilters);
    if (errorMessage || !filters) {
      setError({
        kind: 'validation',
        message: errorMessage || 'Tham số bộ lọc không hợp lệ.',
        fields: [],
      });
      return;
    }

    setError(null);
    setDraftFilters(filters);
    setAppliedFilters(filters);
    setReloadTick((prev) => prev + 1);
  }

  /**
   * Xóa toàn bộ bộ lọc đang nhập và tải lại danh sách mặc định không có query.
   *
   * @returns {void}
   */
  function handleResetFilters() {
    setError(null);
    setSelectedLog(null);
    setDraftFilters({ ...EMPTY_FILTERS });
    setAppliedFilters({ ...EMPTY_FILTERS });
    setReloadTick((prev) => prev + 1);
  }

  /**
   * Gọi lại yêu cầu `GET /api/admin/audit-logs` với bộ lọc đang áp dụng hiện tại.
   *
   * @returns {void}
   */
  function handleRetry() {
    setReloadTick((prev) => prev + 1);
  }

  /**
   * Điều hướng về trang chính mặc định theo vai trò hiện tại.
   *
   * @returns {void}
   */
  function handleGoHome() {
    navigate('/');
  }

  /**
   * Đăng xuất khỏi phiên làm việc hiện tại.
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
        fields: [],
      });
    } finally {
      setIsLoggingOut(false);
    }
  }

  /**
   * Đăng xuất tài khoản hiện tại và chuyển về trang đăng nhập để đổi tài khoản.
   *
   * @returns {Promise<void>}
   */
  async function handleSwitchAccount() {
    await handleLogout();
    navigate('/login', { replace: true });
  }

  return (
    <AuditLogsView
      user={user}
      draftFilters={draftFilters}
      appliedFilters={appliedFilters}
      items={items}
      isLoading={isLoading}
      isLoggingOut={isLoggingOut}
      error={error}
      selectedLog={selectedLog}
      onFilterChange={handleFilterChange}
      onApplyFilters={handleApplyFilters}
      onResetFilters={handleResetFilters}
      onRetry={handleRetry}
      onGoHome={handleGoHome}
      onLogout={handleLogout}
      onSwitchAccount={handleSwitchAccount}
      onSelectLog={setSelectedLog}
    />
  );
}