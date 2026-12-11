import { formatCurrentVietnamDate } from '../utils/dateTime';

/**
 * Chân trang (Page Footer) dùng chung cho các màn hình.
 *
 * @param {object} props Props của component `AppFooter`.
 * @param {string} [props.leftText='Sổ liên lạc điện tử'] Nội dung bên trái footer.
 * @returns {import('react').JSX.Element} Component chân trang.
 */
export default function AppFooter() {
    return (
        <footer className="mt-auto pt-4 border-t border-border flex items-center justify-between font-label text-label-sm text-text-secondary">
            <span>Sổ liên lạc điện từ</span>
            <span>{formatCurrentVietnamDate()}</span>
        </footer>
    );
}