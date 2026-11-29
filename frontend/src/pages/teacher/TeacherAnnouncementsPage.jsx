import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../app/AuthContext';
import { ANNOUNCEMENT_LIMITS } from '../../constants/announcement';
import {
  createClassAnnouncement,
  listClassAnnouncements,
} from '../../services/announcementService';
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
 * Trạng thái lỗi chuẩn hóa cho vùng danh sách hoặc form đăng thông báo của T-06.
 *
 * @typedef {object} TeacherAnnouncementError
 * @property {'validation' | 'forbidden' | 'not_found' | 'server'} kind Phân loại lỗi để quyết định cách hiển thị và nút hành động.
 * @property {string} message Thông báo lỗi hiển thị cho người dùng.
 * @property {Array<{ field: string, message: string }>} [fields] Danh sách lỗi từng trường nếu backend trả về.
 */

/**
 * Giá trị nháp trong form đăng thông báo mới.
 *
 * @typedef {object} AnnouncementDraft
 * @property {string} title Tiêu đề đang nhập.
 * @property {string} content Nội dung đang nhập.
 */

/**
 * Props tùy chọn cho màn hình T-06.
 * Khi hoàn thiện `GET /api/teacher/classes` và ngữ cảnh chọn lớp chủ nhiệm,
 * chỉ cần truyền `classId` (của lớp có `isHomeroom === true`) vào component này;
 * bộ nhập `classId` tạm sẽ tự ẩn.
 *
 * @typedef {object} TeacherAnnouncementsPageProps
 * @property {string | number | null} [classId] ID lớp chủ nhiệm đang chọn từ context/teacher layout.
 * @property {string | null} [classLabel] Tên/nhãn lớp hiển thị kèm (ví dụ `AT20A`).
 */

/**
 * Giá trị nháp rỗng mặc định cho form đăng thông báo.
 *
 * @readonly
 * @type {Readonly<AnnouncementDraft>}
 */
const EMPTY_DRAFT = Object.freeze({
  title: '',
  content: '',
});

/**
 * Kiểm tra hợp lệ `title` và `content` của form đăng thông báo phía client.
 * Backend vẫn là nguồn validate cuối cùng cho mọi yêu cầu ghi.
 *
 * @param {AnnouncementDraft} draft Giá trị tiêu đề và nội dung đang nhập.
 * @returns {{
 *   payload: { title: string, content: string } | null,
 *   errors: { title: string | null, content: string | null }
 * }} Payload đã trim nếu hợp lệ hoặc lỗi theo từng trường.
 */
function validateAnnouncementDraft(draft) {
  const trimmedTitle = draft.title.trim();
  const trimmedContent = draft.content.trim();

  /** @type {{ title: string | null, content: string | null }} */
  const errors = {
    title: null,
    content: null,
  };

  if (trimmedTitle.length === 0) {
    errors.title = 'Tiêu đề không được để trống.';
  } else if (
    trimmedTitle.length < ANNOUNCEMENT_LIMITS.TITLE_MIN_LENGTH ||
    trimmedTitle.length > ANNOUNCEMENT_LIMITS.TITLE_MAX_LENGTH
  ) {
    errors.title = `Tiêu đề sau khi bỏ khoảng trắng thừa phải từ ${ANNOUNCEMENT_LIMITS.TITLE_MIN_LENGTH} đến ${ANNOUNCEMENT_LIMITS.TITLE_MAX_LENGTH} ký tự.`;
  }

  if (trimmedContent.length === 0) {
    errors.content = 'Nội dung không được để trống.';
  } else if (
    trimmedContent.length < ANNOUNCEMENT_LIMITS.CONTENT_MIN_LENGTH ||
    trimmedContent.length > ANNOUNCEMENT_LIMITS.CONTENT_MAX_LENGTH
  ) {
    errors.content = `Nội dung sau khi bỏ khoảng trắng thừa phải từ ${ANNOUNCEMENT_LIMITS.CONTENT_MIN_LENGTH} đến ${ANNOUNCEMENT_LIMITS.CONTENT_MAX_LENGTH} ký tự.`;
  }

  if (errors.title || errors.content) {
    return {
      payload: null,
      errors,
    };
  }

  return {
    payload: {
      title: trimmedTitle,
      content: trimmedContent,
    },
    errors,
  };
}

/**
 * Màn hình `T-06 · Thông báo lớp` (`/teacher/announcements`) dành cho vai trò `TEACHER` (GVCN lớp).
 *
 * Tính năng:
 * - Tải danh sách thông báo bằng `GET /api/classes/:id/announcements` kèm `AbortController`; rỗng vẫn cho phép đăng mới.
 * - Tạm cho phép nhập `classId` (tự chuẩn hóa `02` -> `2`) để test với DB seed cho đến khi có context từ `GET /api/teacher/classes`.
 * - Mở/đóng chi tiết `content` hoàn toàn local từ dữ liệu đã tải; không sửa/xóa thông báo.
 * - Form đăng thông báo `POST /api/classes/:id/announcements` chỉ gửi `{ title, content }` (lớp chỉ đọc, tác giả lấy từ session):
 *   - Validate `title` trim 5–50 ký tự, `content` trim 10–1000 ký tự kèm bộ đếm ký tự trực tiếp.
 *   - Khóa nút gửi khi đang xử lý để chống gửi lặp.
 *   - Giữ nguyên nháp khi gặp lỗi (`400`, `403`, `404`, `500`/`502`/mạng) và nhắc đối chiếu bảng tin trước khi đăng lại nếu timeout.
 *   - Cảnh báo bỏ nháp nếu người dùng bấm Hủy hoặc đổi lớp khi đang có nội dung chưa đăng.
 *
 * @param {TeacherAnnouncementsPageProps} props Thuộc tính truyền từ layout hoặc router.
 * @returns {import('react').JSX.Element} Giao diện khung HTML thô của trang thông báo lớp cho giáo viên chủ nhiệm.
 */
export default function TeacherAnnouncementsPage({
  classId: externalClassId = null,
  classLabel = null,
}) {
  const { user, logout, clearSession } = useAuth();

  const hasExternalClassId = externalClassId !== null && externalClassId !== undefined;
  const externalIdCheck = normalizePositiveIntegerId(externalClassId);

  /** Giá trị đang nhập ở ô `classId` tạm thời. */
  const [draftClassId, setDraftClassId] = useState('');

  /** `classId` đã chốt từ form tạm thời để gọi API. */
  const [manualClassId, setManualClassId] = useState('');

  /** Lỗi nhập liệu riêng của ô chọn `classId` tạm. */
  const [classInputError, setClassInputError] = useState(null);

  /** Bộ đếm ép tải lại danh sách khi bấm Thử lại, Tải lại hoặc sau khi đăng bài thành công. */
  const [reloadTick, setReloadTick] = useState(0);

  /** @type {[ClassAnnouncementItem[], import('react').Dispatch<import('react').SetStateAction<ClassAnnouncementItem[]>>]} */
  const [items, setItems] = useState([]);

  /** @type {[ClassAnnouncementItem | null, import('react').Dispatch<import('react').SetStateAction<ClassAnnouncementItem | null>>]} */
  const [selectedAnnouncement, setSelectedAnnouncement] = useState(null);

  const [isLoadingList, setIsLoadingList] = useState(false);

  /** @type {[TeacherAnnouncementError | null, import('react').Dispatch<import('react').SetStateAction<TeacherAnnouncementError | null>>]} */
  const [listError, setListError] = useState(null);

  /** Trạng thái mở/đóng form đăng thông báo mới. */
  const [isCreateFormOpen, setIsCreateFormOpen] = useState(false);

  /** @type {[AnnouncementDraft, import('react').Dispatch<import('react').SetStateAction<AnnouncementDraft>>]} */
  const [draft, setDraft] = useState({ ...EMPTY_DRAFT });

  /** @type {[{ title: string | null, content: string | null }, import('react').Dispatch<import('react').SetStateAction<{ title: string | null, content: string | null }>>]} */
  const [fieldErrors, setFieldErrors] = useState({ title: null, content: null });

  /** @type {[TeacherAnnouncementError | null, import('react').Dispatch<import('react').SetStateAction<TeacherAnnouncementError | null>>]} */
  const [submitError, setSubmitError] = useState(null);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successNotice, setSuccessNotice] = useState(null);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const activeClassId = hasExternalClassId
    ? externalIdCheck.isValid
      ? externalIdCheck.value
      : ''
    : manualClassId;

  const hasUnsavedDraft = draft.title !== '' || draft.content !== '';

  // Đổi lớp từ prop bên ngoài thì đóng form và xóa nháp cũ tránh đăng nhầm sang lớp mới.
  useEffect(() => {
    setIsCreateFormOpen(false);
    setDraft({ ...EMPTY_DRAFT });
    setFieldErrors({ title: null, content: null });
    setSubmitError(null);
    setSuccessNotice(null);
  }, [activeClassId]);

  useEffect(() => {
    setItems([]);
    setSelectedAnnouncement(null);
    setListError(null);

    if (hasExternalClassId && !externalIdCheck.isEmpty && !externalIdCheck.isValid) {
      setIsLoadingList(false);
      setListError({
        kind: 'validation',
        message: 'ID lớp (classId) phải là số nguyên dương.',
      });
      return undefined;
    }

    if (activeClassId === '') {
      setIsLoadingList(false);
      return undefined;
    }

    const controller = new AbortController();

    async function fetchAnnouncements() {
      setIsLoadingList(true);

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
          setListError({
            kind: 'forbidden',
            message: err?.message || 'Bạn không có quyền truy cập thông báo của lớp này.',
          });
          return;
        }

        if (code === 'NOT_FOUND' || status === 404) {
          setListError({
            kind: 'not_found',
            message:
              err?.message ||
              'Không tìm thấy lớp hoặc bạn không phải giáo viên chủ nhiệm của lớp này.',
          });
          return;
        }

        if (code === 'VALIDATION_ERROR' || status === 400) {
          setListError({
            kind: 'validation',
            message: err?.message || 'ID lớp không hợp lệ.',
          });
          return;
        }

        setListError({
          kind: 'server',
          message:
            status === 502 || status === 503 || status === 504
              ? 'Không kết nối được tới máy chủ backend. Vui lòng thử lại.'
              : err?.message || 'Không tải được thông báo lớp. Vui lòng thử lại.',
        });
      } finally {
        if (!controller.signal.aborted) {
          setIsLoadingList(false);
        }
      }
    }

    fetchAnnouncements();

    return () => {
      controller.abort();
    };
  }, [activeClassId, reloadTick, hasExternalClassId, externalIdCheck.isEmpty, externalIdCheck.isValid, clearSession]);

  /**
   * Hỏi xác nhận nếu đang có nội dung nháp chưa đăng trước khi hủy form hoặc đổi lớp.
   *
   * @param {string} promptMessage Câu thông báo xác nhận.
   * @returns {boolean} `true` nếu có thể tiếp tục, `false` nếu người dùng giữ lại nháp.
   */
  function confirmDiscardDraftIfNeeded(promptMessage) {
    if (!isCreateFormOpen || !hasUnsavedDraft) {
      return true;
    }

    return window.confirm(promptMessage);
  }

  /**
   * Xử lý submit form nhập `classId` tạm thời: chuẩn hóa `02` -> `2` trước khi tải danh sách.
   *
   * @param {import('react').SyntheticEvent<HTMLFormElement>} event Sự kiện submit form.
   * @returns {void}
   */
  function handleSelectClassSubmit(event) {
    event.preventDefault();

    const parsed = normalizePositiveIntegerId(draftClassId);
    if (parsed.isEmpty) {
      setClassInputError('Vui lòng nhập ID lớp chủ nhiệm (ví dụ: 2) để quản lý thông báo.');
      return;
    }

    if (!parsed.isValid) {
      setClassInputError('ID lớp (classId) phải là số nguyên dương hợp lệ.');
      return;
    }

    if (
      parsed.value !== manualClassId &&
      !confirmDiscardDraftIfNeeded('Bạn đang có thông báo chưa đăng. Đổi lớp sẽ xóa nháp hiện tại. Tiếp tục?')
    ) {
      return;
    }

    setClassInputError(null);
    setSuccessNotice(null);
    setDraftClassId(parsed.value);
    setManualClassId(parsed.value);
    setReloadTick((prev) => prev + 1);
  }

  /**
   * Xóa lựa chọn lớp tạm thời và dọn sạch dữ liệu đang hiển thị.
   *
   * @returns {void}
   */
  function handleClearClassSelection() {
    if (
      !confirmDiscardDraftIfNeeded('Bạn đang có thông báo chưa đăng. Xóa lựa chọn lớp sẽ xóa nháp hiện tại. Tiếp tục?')
    ) {
      return;
    }

    setDraftClassId('');
    setManualClassId('');
    setClassInputError(null);
    setItems([]);
    setSelectedAnnouncement(null);
    setListError(null);
    setSuccessNotice(null);
  }

  /**
   * Tải lại danh sách thông báo cho lớp đang chọn mà không xóa nháp đang mở trong form.
   *
   * @returns {void}
   */
  function handleReloadList() {
    if (activeClassId === '') {
      return;
    }
    setReloadTick((prev) => prev + 1);
  }

  /**
   * Mở form đăng thông báo mới cho lớp chủ nhiệm hiện tại.
   *
   * @returns {void}
   */
  function handleOpenCreateForm() {
    setSubmitError(null);
    setFieldErrors({ title: null, content: null });
    setSuccessNotice(null);
    setIsCreateFormOpen(true);
  }

  /**
   * Đóng form đăng thông báo; cảnh báo nếu người dùng đã nhập nháp.
   *
   * @returns {void}
   */
  function handleCancelCreateForm() {
    if (isSubmitting) {
      return;
    }

    if (!confirmDiscardDraftIfNeeded('Bạn có thay đổi chưa đăng. Hủy sẽ bỏ toàn bộ nội dung nháp. Tiếp tục?')) {
      return;
    }

    setIsCreateFormOpen(false);
    setDraft({ ...EMPTY_DRAFT });
    setFieldErrors({ title: null, content: null });
    setSubmitError(null);
  }

  /**
   * Cập nhật trường `title` hoặc `content` trong nháp và xóa lỗi của trường tương ứng.
   *
   * @param {import('react').ChangeEvent<HTMLInputElement | HTMLTextAreaElement>} event Sự kiện thay đổi input/textarea.
   * @returns {void}
   */
  function handleDraftChange(event) {
    const { name, value } = event.target;

    setDraft((prev) => ({
      ...prev,
      [name]: value,
    }));

    setFieldErrors((prev) => ({
      ...prev,
      [name]: null,
    }));

    if (submitError) {
      setSubmitError(null);
    }
  }

  /**
   * Gửi yêu cầu `POST /api/classes/:id/announcements` để đăng thông báo mới.
   * Khóa gửi lặp trong lúc request đang chạy và giữ nguyên nháp nếu gặp lỗi.
   *
   * @param {import('react').SyntheticEvent<HTMLFormElement>} event Sự kiện submit form đăng thông báo.
   * @returns {Promise<void>}
   */
  async function handleCreateSubmit(event) {
    event.preventDefault();

    if (isSubmitting || activeClassId === '') {
      return;
    }

    const { payload, errors } = validateAnnouncementDraft(draft);
    setFieldErrors(errors);

    if (!payload) {
      setSubmitError({
        kind: 'validation',
        message: 'Vui lòng kiểm tra lại tiêu đề và nội dung trước khi đăng.',
      });
      return;
    }

    setIsSubmitting(true);
    setSubmitError(null);
    setSuccessNotice(null);

    try {
      const data = await createClassAnnouncement(activeClassId, payload);
      const created = data?.announcement;

      setIsCreateFormOpen(false);
      setDraft({ ...EMPTY_DRAFT });
      setFieldErrors({ title: null, content: null });
      setSuccessNotice(
        created?.title
          ? `Đã đăng thông báo "${created.title}"${created.id ? ` (#${created.id})` : ''}.`
          : 'Đã đăng thông báo thành công.',
      );

      // Tải lại bảng tin để lấy đầy đủ content và createdAt từ server.
      setReloadTick((prev) => prev + 1);
    } catch (err) {
      const code = err?.code;
      const status = err?.status;

      if (code === 'UNAUTHENTICATED' || status === 401) {
        setItems([]);
        setSelectedAnnouncement(null);
        setDraft({ ...EMPTY_DRAFT });
        setIsCreateFormOpen(false);
        clearSession();
        return;
      }

      if (code === 'VALIDATION_ERROR' || status === 400) {
        setSubmitError({
          kind: 'validation',
          message: err?.message || 'Dữ liệu thông báo không hợp lệ.',
          fields: Array.isArray(err?.fields) ? err.fields : [],
        });
        return;
      }

      if (code === 'FORBIDDEN' || status === 403) {
        setItems([]);
        setSelectedAnnouncement(null);
        setSubmitError({
          kind: 'forbidden',
          message: err?.message || 'Bạn không có quyền đăng thông báo cho lớp này.',
        });
        return;
      }

      if (code === 'NOT_FOUND' || status === 404) {
        setItems([]);
        setSelectedAnnouncement(null);
        setSubmitError({
          kind: 'not_found',
          message:
            err?.message ||
            'Không tìm thấy lớp hoặc bạn không còn là giáo viên chủ nhiệm của lớp này.',
        });
        return;
      }

      // Lỗi mạng / 500 / 502 / timeout: giữ nháp, không tự gửi lại POST.
      setSubmitError({
        kind: 'server',
        message:
          status === 502 || status === 503 || status === 504
            ? 'Không kết nối được tới máy chủ backend. Hãy kiểm tra lại bảng tin trước khi đăng lại để tránh trùng thông báo.'
            : err?.message ||
              'Chưa xác nhận được kết quả đăng thông báo. Hãy tải lại bảng tin để kiểm tra trước khi đăng lại.',
      });
    } finally {
      setIsSubmitting(false);
    }
  }

  /**
   * Bật hoặc tắt phần chi tiết nội dung thông báo hoàn toàn local.
   *
   * @param {ClassAnnouncementItem} item Bản ghi thông báo được chọn.
   * @returns {void}
   */
  function handleToggleDetail(item) {
    setSelectedAnnouncement((prev) => (prev?.id === item.id ? null : item));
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
      setListError({
        kind: 'server',
        message: err?.message || 'Chưa xác nhận được đăng xuất. Vui lòng thử lại.',
      });
    } finally {
      setIsLoggingOut(false);
    }
  }

  const trimmedTitleLength = draft.title.trim().length;
  const trimmedContentLength = draft.content.trim().length;

  // Rỗng danh sách vẫn cho phép đăng; chỉ khóa khi chưa chọn lớp hoặc GET lỗi quyền/mạng.
  const canOpenCreateForm = activeClassId !== '' && !isLoadingList && !listError;
  const activeClassDisplay = classLabel ? `${classLabel} (ID #${activeClassId})` : `Lớp #${activeClassId}`;

  return (
    <main>
      {/* Thanh điều hướng tạm (sẽ tách sang TeacherLayout khi nhóm chốt giao diện) */}
      <header>
        <nav aria-label="Điều hướng giáo viên tạm thời">
          <Link to="/teacher/classes">Trang chủ Giáo viên (placeholder)</Link>
          {' | '}
          <strong>Thông báo lớp (T-06)</strong>
          {' | '}
          <span>
            {user?.fullName || 'Giáo viên'} ({user?.role})
          </span>{' '}
          <button type="button" onClick={handleLogout} disabled={isLoggingOut}>
            {isLoggingOut ? 'Đang đăng xuất...' : 'Đăng xuất'}
          </button>
        </nav>
        <hr />
      </header>

      <h1>T-06 · Thông báo lớp (Giáo viên chủ nhiệm)</h1>

      {/* Bộ chọn classId tạm cho đến khi tích hợp danh sách lớp từ GET /api/teacher/classes */}
      {!hasExternalClassId ? (
        <section aria-label="Chọn lớp chủ nhiệm tạm thời để kiểm thử">
          <h2>Chọn lớp chủ nhiệm (tạm thời)</h2>
          <p>
            Chưa có API danh sách lớp phân công từ đồng đội — nhập trực tiếp <code>classId</code>{' '}
            của lớp chủ nhiệm để test (ví dụ <code>2</code> theo DB seed).
          </p>

          <form onSubmit={handleSelectClassSubmit} noValidate>
            <label htmlFor="teacher-announcements-classId">ID lớp (classId): </label>
            <input
              id="teacher-announcements-classId"
              name="classId"
              type="text"
              inputMode="numeric"
              value={draftClassId}
              onChange={(event) => {
                setDraftClassId(event.target.value);
                if (classInputError) {
                  setClassInputError(null);
                }
              }}
              placeholder="Ví dụ: 2"
            />{' '}
            <button type="submit" disabled={isLoadingList || isSubmitting}>
              Tải bảng tin
            </button>{' '}
            <button
              type="button"
              onClick={handleClearClassSelection}
              disabled={isSubmitting}
            >
              Xóa chọn
            </button>
          </form>

          {classInputError && (
            <p role="alert">
              <strong>Lỗi nhập liệu:</strong> {classInputError}
            </p>
          )}
        </section>
      ) : (
        <section aria-label="Thông tin lớp chủ nhiệm đang chọn">
          <p>
            <strong>Lớp chủ nhiệm đang chọn:</strong> {activeClassDisplay}
          </p>
        </section>
      )}

      <hr />

      {/* Thanh hành động và thông báo thành công */}
      <section aria-label="Thao tác bảng tin">
        <div>
          <button
            type="button"
            onClick={handleOpenCreateForm}
            disabled={!canOpenCreateForm || isCreateFormOpen}
          >
            Đăng thông báo
          </button>{' '}
          <button
            type="button"
            onClick={handleReloadList}
            disabled={activeClassId === '' || isLoadingList}
          >
            Tải lại bảng tin
          </button>
        </div>

        {successNotice && (
          <p role="status">
            <strong>Thành công:</strong> {successNotice}
          </p>
        )}
      </section>

      {/* Form đăng thông báo mới (chỉ gửi title và content, lớp chỉ đọc) */}
      {isCreateFormOpen && activeClassId !== '' && (
        <>
          <hr />
          <section aria-label="Form đăng thông báo mới">
            <h2>Đăng thông báo mới</h2>

            <form onSubmit={handleCreateSubmit} noValidate>
              <div>
                <label htmlFor="announcement-readonly-class">Lớp áp dụng (chỉ đọc): </label>
                <input
                  id="announcement-readonly-class"
                  type="text"
                  value={activeClassDisplay}
                  readOnly
                  disabled
                />
              </div>

              <div>
                <label htmlFor="announcement-title">
                  Tiêu đề <span aria-hidden="true">*</span>:{' '}
                </label>
                <br />
                <input
                  id="announcement-title"
                  name="title"
                  type="text"
                  value={draft.title}
                  onChange={handleDraftChange}
                  disabled={isSubmitting}
                  size={60}
                  placeholder="Nhập tiêu đề (5–50 ký tự sau trim)"
                />
                <div>
                  <small>
                    Độ dài sau trim: {trimmedTitleLength} / {ANNOUNCEMENT_LIMITS.TITLE_MAX_LENGTH}{' '}
                    ký tự (tối thiểu {ANNOUNCEMENT_LIMITS.TITLE_MIN_LENGTH})
                  </small>
                </div>
                {fieldErrors.title && (
                  <p role="alert">
                    <strong>Lỗi tiêu đề:</strong> {fieldErrors.title}
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="announcement-content">
                  Nội dung <span aria-hidden="true">*</span>:{' '}
                </label>
                <br />
                <textarea
                  id="announcement-content"
                  name="content"
                  rows={6}
                  cols={60}
                  value={draft.content}
                  onChange={handleDraftChange}
                  disabled={isSubmitting}
                  placeholder="Nhập nội dung thông báo (10–1000 ký tự sau trim)"
                />
                <div>
                  <small>
                    Độ dài sau trim: {trimmedContentLength} /{' '}
                    {ANNOUNCEMENT_LIMITS.CONTENT_MAX_LENGTH} ký tự (tối thiểu{' '}
                    {ANNOUNCEMENT_LIMITS.CONTENT_MIN_LENGTH})
                  </small>
                </div>
                {fieldErrors.content && (
                  <p role="alert">
                    <strong>Lỗi nội dung:</strong> {fieldErrors.content}
                  </p>
                )}
              </div>

              {submitError && (
                <div role="alert">
                  <p>
                    <strong>Không thể đăng thông báo:</strong> {submitError.message}
                  </p>
                  {Array.isArray(submitError.fields) && submitError.fields.length > 0 && (
                    <ul>
                      {submitError.fields.map((item, index) => (
                        <li key={`${item.field}-${index}`}>
                          <code>{item.field}</code>: {item.message}
                        </li>
                      ))}
                    </ul>
                  )}
                  {submitError.kind === 'server' && (
                    <p>
                      <button
                        type="button"
                        onClick={handleReloadList}
                        disabled={isLoadingList || isSubmitting}
                      >
                        Kiểm tra lại bảng tin (giữ nguyên nháp)
                      </button>
                    </p>
                  )}
                </div>
              )}

              <div>
                <button type="submit" disabled={isSubmitting}>
                  {isSubmitting ? 'Đang đăng...' : 'Đăng'}
                </button>{' '}
                <button type="button" onClick={handleCancelCreateForm} disabled={isSubmitting}>
                  Hủy
                </button>
              </div>
            </form>
          </section>
        </>
      )}

      <hr />

      {/* Vùng danh sách thông báo của lớp */}
      <section aria-label="Danh sách thông báo lớp">
        <h2>
          Danh sách thông báo
          {activeClassId ? ` — ${activeClassDisplay}` : ''}
          {!isLoadingList && !listError && activeClassId ? ` (${items.length})` : ''}
        </h2>

        {activeClassId === '' && !listError && (
          <p>Chưa chọn lớp chủ nhiệm. Vui lòng nhập ID lớp để xem và đăng thông báo.</p>
        )}

        {isLoadingList && <p role="status">Đang tải thông báo...</p>}

        {!isLoadingList && listError && (
          <div role="alert">
            <p>{listError.message}</p>
            {listError.kind === 'server' && activeClassId !== '' && (
              <button type="button" onClick={handleReloadList}>
                Thử lại
              </button>
            )}
          </div>
        )}

        {!isLoadingList && !listError && activeClassId !== '' && items.length === 0 && (
          <p>Lớp chưa có thông báo. Bạn vẫn có thể bấm &ldquo;Đăng thông báo&rdquo; để tạo mới.</p>
        )}

        {!isLoadingList && !listError && items.length > 0 && (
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