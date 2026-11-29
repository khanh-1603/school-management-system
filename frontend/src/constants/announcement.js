/**
 * Giới hạn độ dài sau khi `trim()` của tiêu đề và nội dung thông báo lớp
 * (khớp quy tắc validation ở backend).
 *
 * @readonly
 * @type {Readonly<{
 *   TITLE_MIN_LENGTH: number,
 *   TITLE_MAX_LENGTH: number,
 *   CONTENT_MIN_LENGTH: number,
 *   CONTENT_MAX_LENGTH: number
 * }>}
 */
export const ANNOUNCEMENT_LIMITS = Object.freeze({
  TITLE_MIN_LENGTH: 5,
  TITLE_MAX_LENGTH: 50,
  CONTENT_MIN_LENGTH: 10,
  CONTENT_MAX_LENGTH: 1000,
});