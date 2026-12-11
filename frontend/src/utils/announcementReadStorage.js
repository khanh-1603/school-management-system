/**
 * Tiền tố khóa lưu danh sách ID thông báo đã mở xem danh sách (ẩn badge đỏ ở tab/menu).
 *
 * @type {string}
 */
const SEEN_STORAGE_PREFIX = 'sms_ann_seen';

/**
 * Tiền tố khóa lưu danh sách ID thông báo đã đọc chi tiết (ẩn chấm đỏ + icon chuông trên thẻ).
 *
 * @type {string}
 */
const READ_STORAGE_PREFIX = 'sms_ann_read';

/**
 * Tạo khóa lưu trữ `localStorage` theo người dùng và lớp học.
 *
 * @param {string} prefix Tiền tố phân loại trạng thái (`sms_ann_seen` hoặc `sms_ann_read`).
 * @param {string | number | null | undefined} userId ID tài khoản phụ huynh đang đăng nhập.
 * @param {string | number | null | undefined} classId ID lớp học đang theo dõi.
 * @returns {string | null} Khóa hợp lệ hoặc `null` nếu thiếu `userId`/`classId`.
 */
function buildStorageKey(prefix, userId, classId) {
    const normalizedUserId = String(userId ?? '').trim();
    const normalizedClassId = String(classId ?? '').trim();

    if (!normalizedUserId || !normalizedClassId) {
        return null;
    }

    return `${prefix}_${normalizedUserId}_${normalizedClassId}`;
}

/**
 * Đọc tập hợp ID thông báo từ `localStorage` an toàn (không văng lỗi ở chế độ ẩn danh).
 *
 * @param {string | null} key Khóa lưu trữ trong `localStorage`.
 * @returns {Set<string>} Tập hợp các ID thông báo dạng chuỗi.
 */
function readIdSet(key) {
    if (!key || typeof window === 'undefined' || !window.localStorage) {
        return new Set();
    }

    try {
        const raw = window.localStorage.getItem(key);
        if (!raw) {
            return new Set();
        }
        const parsed = JSON.parse(raw);
        if (!Array.isArray(parsed)) {
            return new Set();
        }
        return new Set(parsed.map((id) => String(id)).filter(Boolean));
    } catch {
        return new Set();
    }
}

/**
 * Ghi tập hợp ID thông báo xuống `localStorage`.
 *
 * @param {string | null} key Khóa lưu trữ trong `localStorage`.
 * @param {Set<string>} idSet Tập hợp ID cần lưu.
 * @returns {void}
 */
function writeIdSet(key, idSet) {
    if (!key || typeof window === 'undefined' || !window.localStorage) {
        return;
    }

    try {
        window.localStorage.setItem(key, JSON.stringify(Array.from(idSet)));
    } catch {
        // Bỏ qua nếu trình duyệt chặn storage hoặc đầy bộ nhớ cục bộ
    }
}

/**
 * Lấy danh sách ID thông báo đã thấy trên tab của một lớp.
 *
 * @param {string | number | null | undefined} userId ID phụ huynh.
 * @param {string | number | null | undefined} classId ID lớp học.
 * @returns {Set<string>} Tập ID đã thấy.
 */
export function getSeenAnnouncementIds(userId, classId) {
    return readIdSet(buildStorageKey(SEEN_STORAGE_PREFIX, userId, classId));
}

/**
 * Đánh dấu một danh sách thông báo là đã thấy khi phụ huynh mở tab Thông báo lớp.
 *
 * @param {string | number | null | undefined} userId ID phụ huynh.
 * @param {string | number | null | undefined} classId ID lớp học.
 * @param {Array<string | number>} announcementIds Danh sách ID thông báo cần đánh dấu.
 * @returns {Set<string>} Tập ID đã thấy sau khi cập nhật.
 */
export function markAnnouncementsSeen(userId, classId, announcementIds) {
    const key = buildStorageKey(SEEN_STORAGE_PREFIX, userId, classId);
    const current = readIdSet(key);

    for (const id of announcementIds) {
        const normalized = String(id ?? '').trim();
        if (normalized) {
            current.add(normalized);
        }
    }

    writeIdSet(key, current);
    return current;
}

/**
 * Lấy danh sách ID thông báo đã đọc chi tiết (đã tắt chuông trên thẻ).
 *
 * @param {string | number | null | undefined} userId ID phụ huynh.
 * @param {string | number | null | undefined} classId ID lớp học.
 * @returns {Set<string>} Tập ID đã đọc.
 */
export function getReadAnnouncementIds(userId, classId) {
    return readIdSet(buildStorageKey(READ_STORAGE_PREFIX, userId, classId));
}

/**
 * Đánh dấu một hoặc nhiều thông báo là đã đọc (tắt chấm đỏ và chuông trên thẻ).
 *
 * @param {string | number | null | undefined} userId ID phụ huynh.
 * @param {string | number | null | undefined} classId ID lớp học.
 * @param {Array<string | number>} announcementIds Danh sách ID thông báo cần đánh dấu đã đọc.
 * @returns {Set<string>} Tập ID đã đọc sau khi cập nhật.
 */
export function markAnnouncementsRead(userId, classId, announcementIds) {
    const key = buildStorageKey(READ_STORAGE_PREFIX, userId, classId);
    const current = readIdSet(key);

    for (const id of announcementIds) {
        const normalized = String(id ?? '').trim();
        if (normalized) {
            current.add(normalized);
        }
    }

    writeIdSet(key, current);
    return current;
}