import { ArrowLeft, Home } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../app/AuthContext';
import { getHomePathByRole } from '../constants/roles';

export function NotFoundPage() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const homePath = user ? getHomePathByRole(user.role) : '/login';
  const primaryLabel = user ? 'Quay về trang chính' : 'Về trang đăng nhập';

  return (
    <main className="min-h-screen w-full bg-background flex flex-col items-center justify-center text-center px-6 py-12">
      <span className="inline-flex items-center px-3 py-1 rounded-full bg-warning-soft text-on-warning-soft border border-warning/40 font-label text-label-md mb-4">
        HTTP 404 · Not Found
      </span>

      <p className="font-title text-[4.5rem] sm:text-[6rem] font-bold leading-none text-primary-navy tracking-tight select-none">
        404
      </p>

      <h1 className="text-headline-lg text-text-primary mt-4">
        Không tìm thấy trang
      </h1>

      <p className="text-body-md text-text-secondary max-w-md mt-2.5">
        Đường dẫn bạn truy cập không tồn tại hoặc đã bị thay đổi. Vui lòng kiểm tra lại liên kết hoặc quay về trang làm việc chính.
      </p>

      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3 w-full max-w-sm sm:max-w-none mt-8">
        <button
          type="button"
          onClick={() => navigate(homePath, { replace: true })}
          className="h-control-height px-5 rounded bg-primary-blue hover:bg-primary-blue-hover text-on-primary-blue font-body text-body-strong inline-flex items-center justify-center gap-2 transition-colors duration-state-change cursor-pointer"
        >
          <Home className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>{primaryLabel}</span>
        </button>

        <button
          type="button"
          onClick={() => navigate(-1)}
          className="h-control-height px-5 rounded bg-soft-blue text-text-primary border border-border-strong hover:bg-primary-blue/15 font-body text-body-strong inline-flex items-center justify-center gap-2 transition-colors duration-state-change cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>Quay lại trang trước</span>
        </button>
      </div>
    </main>
  );
}

export default NotFoundPage;