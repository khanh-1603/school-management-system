import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../../app/AuthContext';
import { api } from '../../services/api';
import { listClassAnnouncements } from '../../services/announcementService';
import { normalizePositiveIntegerId } from '../../utils/id';
import ParentAnnouncementsView from './ParentAnnouncementsView';

/**
 * Thông tin một học sinh đã liên kết với tài khoản phụ huynh (`GET /students`).
 *
 * @typedef {object} LinkedStudentItem
 * @property {string} id ID học sinh.
 * @property {string} studentCode Mã học sinh (ví dụ: `AT200101`).
 * @property {string} fullName Họ và tên học sinh.
 * @property {string} classId ID lớp học hiện tại của học sinh (`class.id`).
 * @property {string} className Tên lớp học (`class.name`).
 * @property {string} classCode Mã lớp học (`class.classCode`).
 */

/**
 * Bản ghi thông báo lớp trả về từ `GET /classes/:id/announcements`.
 *
 * @typedef {object} ClassAnnouncementItem
 * @property {string} id ID thông báo.
 * @property {string} [classId] ID lớp học nhận thông báo.
 * @property {string} title Tiêu đề thông báo.
 * @property {string} content Nội dung chi tiết thông báo.
 * @property {'IMPORTANT' | 'NORMAL' | 'CLASS' | string} [priority] Mức độ ưu tiên hoặc phân loại thông báo.
 * @property {'IMPORTANT' | 'CLASS' | string} [category] Nhãn phân loại nếu backend trả theo trường `category`.
 * @property {boolean} [isImportant] Cờ đánh dấu thông báo quan trọng nếu backend trả boolean.
 * @property {string} [authorName] Tên giáo viên đăng thông báo.
 * @property {string} [createdByName] Tên người tạo (tương thích ngược DTO backend).
 * @property {string} createdAt Thời điểm tạo dạng ISO 8601 UTC.
 */

/**
 * Trạng thái lỗi chuẩn hóa cho màn hình `P-07`.
 *
 * @typedef {object} ParentAnnouncementError
 * @property {'forbidden' | 'not_found' | 'server'} kind Phân loại lỗi để quyết định màn hình trạng thái.
 * @property {string} message Thông báo lỗi hiển thị cho phụ huynh.
 */

/**
 * Chuẩn hóa một phần tử học sinh liên kết từ `GET /students`.
 * Hỗ trợ cả cấu trúc chuẩn `{ id, studentCode, fullName, class: { id, name, classCode } }`
 * lẫn cấu trúc phẳng phòng trường hợp truyền từ props/context.
 *
 * @param {Record<string, unknown>} raw Đối tượng học sinh thô từ API hoặc context.
 * @returns {LinkedStudentItem} Đối tượng học sinh đã chuẩn hóa kiểu chuỗi.
 */
function normalizeLinkedStudent(raw) {
  const nestedClass =
    raw?.class && typeof raw.class === 'object'
      ? /** @type {Record<string, unknown>} */ (raw.class)
      : null;

  return {
    id: String(raw?.id ?? raw?.studentId ?? ''),
    studentCode: String(raw?.studentCode ?? raw?.code ?? ''),
    fullName: String(raw?.fullName ?? raw?.name ?? 'Học sinh'),
    classId: String(nestedClass?.id ?? raw?.classId ?? raw?.classroomId ?? ''),
    className: String(nestedClass?.name ?? raw?.className ?? ''),
    classCode: String(nestedClass?.classCode ?? raw?.classCode ?? ''),
  };
}

/**
 * Sắp xếp danh sách thông báo theo thời gian đăng mới nhất lên đầu (`createdAt` giảm dần).
 *
 * @param {ClassAnnouncementItem[]} list Danh sách thông báo thô từ API.
 * @returns {ClassAnnouncementItem[]} Mảng thông báo đã sắp xếp mới nhất trước.
 */
function sortAnnouncementsNewestFirst(list) {
  return [...list].sort((a, b) => {
    const timeA = a?.createdAt ? new Date(a.createdAt).getTime() : 0;
    const timeB = b?.createdAt ? new Date(b.createdAt).getTime() : 0;
    if (Number.isNaN(timeA) || Number.isNaN(timeB)) {
      return 0;
    }
    return timeB - timeA;
  });
}

/**
 * Container quản lý state và luồng dữ liệu cho màn hình `P-07 · Thông báo lớp` (`/parent/announcements`).
 *
 * Nhiệm vụ:
 * - Tải danh sách học sinh liên kết của phụ huynh từ `GET /students`.
 * - Đồng bộ `studentId` đang chọn với query string `?studentId=...` và kiểm tra quyền truy cập.
 * - Gọi `listClassAnnouncements` (`GET /classes/:id/announcements`) theo `class.id` của con đang chọn kèm `AbortController`.
 * - Phân loại lỗi `401` (`clearSession()`), `403`, `404`, `500`/lỗi mạng.
 *
 * @param {{ initialStudents?: LinkedStudentItem[] }} [props] Props tùy chọn khi truyền sẵn danh sách con liên kết.
 * @returns {import('react').JSX.Element} Component giao diện thuần đã gắn đầy đủ state và handler.
 */
export default function ParentAnnouncementsPage({ initialStudents } = {}) {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { user, logout, clearSession } = useAuth();

  const presetStudents = useMemo(() => {
    const source = Array.isArray(initialStudents)
      ? initialStudents
      : Array.isArray(user?.students)
        ? user.students
        : null;
    return source ? source.map(normalizeLinkedStudent).filter((s) => s.id !== '') : null;
  }, [initialStudents, user]);

  /** @type {[LinkedStudentItem[], import('react').Dispatch<import('react').SetStateAction<LinkedStudentItem[]>>]} */
  const [students, setStudents] = useState(() => presetStudents || []);
  const [isLoadingStudents, setIsLoadingStudents] = useState(() => presetStudents === null);

  /** @type {[ClassAnnouncementItem[], import('react').Dispatch<import('react').SetStateAction<ClassAnnouncementItem[]>>]} */
  const [items, setItems] = useState([]);
  const [isLoadingAnnouncements, setIsLoadingAnnouncements] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  /** @type {[ParentAnnouncementError | null, import('react').Dispatch<import('react').SetStateAction<ParentAnnouncementError | null>>]} */
  const [error, setError] = useState(null);

  /** Bộ đếm ép tải lại dữ liệu khi bấm nút Thử lại / Tải lại. */
  const [reloadTick, setReloadTick] = useState(0);

  const requestedStudentIdParam = searchParams.get('studentId') || '';

  // 1. Tải danh sách học sinh liên kết từ GET /students
  useEffect(() => {
    if (presetStudents !== null) {
      setStudents(presetStudents);
      setIsLoadingStudents(false);
      return undefined;
    }

    const controller = new AbortController();

    async function fetchLinkedStudents() {
      setIsLoadingStudents(true);
      setError(null);

      try {
        const data = await api.get('/students', {
          signal: controller.signal,
        });

        if (controller.signal.aborted) {
          return;
        }

        const rawList = Array.isArray(data?.items)
          ? data.items
          : Array.isArray(data)
            ? data
            : [];
        setStudents(rawList.map(normalizeLinkedStudent).filter((s) => s.id !== ''));
      } catch (err) {
        if (controller.signal.aborted || err?.name === 'AbortError') {
          return;
        }

        const code = err?.code;
        const status = err?.status;

        if (code === 'UNAUTHENTICATED' || status === 401) {
          clearSession();
          return;
        }

        if (code === 'FORBIDDEN' || status === 403) {
          setError({
            kind: 'forbidden',
            message: err?.message || 'Bạn không có quyền truy cập danh sách học sinh liên kết.',
          });
          return;
        }

        if (code === 'NOT_FOUND' || status === 404) {
          setError({
            kind: 'not_found',
            message: err?.message || 'Không tìm thấy hồ sơ học sinh liên kết.',
          });
          return;
        }

        setError({
          kind: 'server',
          message:
            status === 502 || status === 503 || status === 504
              ? 'Không kết nối được tới máy chủ backend. Vui lòng thử lại.'
              : err?.message || 'Không tải được thông tin học sinh liên kết. Vui lòng thử lại.',
        });
      } finally {
        if (!controller.signal.aborted) {
          setIsLoadingStudents(false);
        }
      }
    }

    fetchLinkedStudents();

    return () => {
      controller.abort();
    };
  }, [presetStudents, reloadTick, clearSession]);

  // 2. Xác định học sinh đang chọn & kiểm tra studentId trên URL có thuộc danh sách con liên kết không
  const selectionResolution = useMemo(() => {
    if (isLoadingStudents || students.length === 0) {
      return { student: null, unauthorizedStudent: false };
    }

    if (requestedStudentIdParam.trim() === '') {
      return { student: students[0], unauthorizedStudent: false };
    }

    const idCheck = normalizePositiveIntegerId(requestedStudentIdParam);
    const normalizedId = idCheck.isValid ? idCheck.value : requestedStudentIdParam.trim();
    const matched = students.find((s) => s.id === normalizedId);

    if (!matched) {
      return { student: null, unauthorizedStudent: true };
    }

    return { student: matched, unauthorizedStudent: false };
  }, [isLoadingStudents, students, requestedStudentIdParam]);

  const selectedStudent = selectionResolution.student;
  const isUnauthorizedStudent = selectionResolution.unauthorizedStudent;

  // 3. Tải danh sách thông báo theo class.id của học sinh đang chọn (GET /classes/:id/announcements)
  useEffect(() => {
    if (isLoadingStudents) {
      return undefined;
    }

    if (isUnauthorizedStudent) {
      setItems([]);
      setIsLoadingAnnouncements(false);
      setError({
        kind: 'forbidden',
        message: 'Học sinh được yêu cầu không thuộc danh sách liên kết của tài khoản phụ huynh này.',
      });
      return undefined;
    }

    if (!selectedStudent || !selectedStudent.classId) {
      setItems([]);
      setIsLoadingAnnouncements(false);
      return undefined;
    }

    const controller = new AbortController();

    async function fetchAnnouncements() {
      setIsLoadingAnnouncements(true);
      setError(null);

      try {
        const data = await listClassAnnouncements(selectedStudent.classId, {
          signal: controller.signal,
        });

        if (controller.signal.aborted) {
          return;
        }

        const rawItems = Array.isArray(data?.items)
          ? data.items
          : Array.isArray(data)
            ? data
            : [];
        setItems(sortAnnouncementsNewestFirst(rawItems));
      } catch (err) {
        if (controller.signal.aborted || err?.name === 'AbortError') {
          return;
        }

        const code = err?.code;
        const status = err?.status;

        if (code === 'UNAUTHENTICATED' || status === 401) {
          setItems([]);
          clearSession();
          return;
        }

        if (code === 'FORBIDDEN' || status === 403) {
          setItems([]);
          setError({
            kind: 'forbidden',
            message: err?.message || 'Bạn không có quyền xem thông báo của lớp học này.',
          });
          return;
        }

        if (code === 'NOT_FOUND' || status === 404) {
          setItems([]);
          setError({
            kind: 'not_found',
            message: err?.message || 'Không tìm thấy lớp học hoặc danh sách thông báo.',
          });
          return;
        }

        setItems([]);
        setError({
          kind: 'server',
          message:
            status === 502 || status === 503 || status === 504
              ? 'Không kết nối được tới máy chủ backend. Vui lòng thử lại.'
              : err?.message || 'Không tải được thông báo lớp. Vui lòng thử lại.',
        });
      } finally {
        if (!controller.signal.aborted) {
          setIsLoadingAnnouncements(false);
        }
      }
    }

    fetchAnnouncements();

    return () => {
      controller.abort();
    };
  }, [
    isLoadingStudents,
    isUnauthorizedStudent,
    selectedStudent,
    reloadTick,
    clearSession,
  ]);

  /**
   * Xử lý khi phụ huynh chọn học sinh khác từ dropdown `Học sinh đang xem`.
   *
   * @param {string} nextStudentId ID học sinh vừa chọn.
   * @returns {void}
   */
  function handleSelectStudent(nextStudentId) {
    if (!nextStudentId) {
      return;
    }

    setError(null);
    const nextParams = new URLSearchParams(searchParams);
    nextParams.set('studentId', nextStudentId);
    setSearchParams(nextParams, { replace: true });
  }

  /**
   * Tải lại dữ liệu học sinh và danh sách thông báo hiện tại.
   *
   * @returns {void}
   */
  function handleRetry() {
    setError(null);
    setReloadTick((prev) => prev + 1);
  }

  /**
   * Điều hướng về trang chính của phân hệ Phụ huynh (`P-01`).
   *
   * @returns {void}
   */
  function handleGoHome() {
    navigate('/parent/students');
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
    <ParentAnnouncementsView
      user={user}
      students={students}
      selectedStudent={selectedStudent}
      items={items}
      isLoading={isLoadingStudents || isLoadingAnnouncements}
      isLoggingOut={isLoggingOut}
      error={error}
      onSelectStudent={handleSelectStudent}
      onRetry={handleRetry}
      onGoHome={handleGoHome}
      onLogout={handleLogout}
      onSwitchAccount={handleSwitchAccount}
    />
  );
}