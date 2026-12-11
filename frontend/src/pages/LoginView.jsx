import { AlertCircle, Clock } from 'lucide-react';

/**
 * UI thuần cho cụm màn hình Xác thực (AUTH-01, S-AUTH-INVALID, S-401).
 */
export default function LoginView({
  email,
  password,
  showPassword,
  isSubmitting,
  isLocked,
  isSessionExpired,
  alert,
  emailError,
  passwordError,
  emailRef,
  passwordRef,
  onEmailChange,
  onPasswordChange,
  onTogglePassword,
  onSubmit,
}) {
  const submitLabel = isSubmitting
    ? 'Đang đăng nhập...'
    : isSessionExpired
      ? 'Đăng nhập lại'
      : 'Đăng nhập';

  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-12 bg-surface">
      {/* Cột trái — Brand Panel (ẩn trên mobile, hiện từ lg trở lên) */}
      <aside className="hidden lg:flex lg:col-span-4 bg-primary-navy text-on-primary-navy p-page-desktop flex-col justify-between min-h-screen">
        {/* Header thương hiệu */}
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded bg-white/15 flex items-center justify-center shrink-0">
            <svg
              className="w-5 h-5 text-on-primary-navy"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20" />
            </svg>
          </div>
          <div className="flex flex-col">
            <span className="text-headline-md text-on-primary-navy">
              Sổ liên lạc điện tử
            </span>
            <span className="text-label-md text-on-navy-secondary">
              Kết nối cùng gia đình
            </span>
          </div>
        </div>

        {/* Khối thông điệp chính */}
        <div className="max-w-lg my-auto py-12 flex flex-col gap-6">
          <h2 className="text-display-lg text-on-primary-navy">
            Gia đình và nhà trường, cùng theo sát việc học.
          </h2>
          <p className="text-title-md text-on-navy-secondary font-normal">
            Một nơi để xem kết quả, theo dõi điểm danh và trao đổi thông tin nghỉ học.
          </p>
          <div className="h-px w-full bg-on-navy-secondary/25" />
          <p className="text-body-strong text-on-primary-navy">
            Thông tin đúng người. Việc cần làm rõ ràng.
          </p>
        </div>

        {/* Footer cột trái */}
        <div className="text-label-sm uppercase tracking-wider text-on-navy-secondary">
          CỔNG KẾT NỐI PHỤ HUYNH VÀ NHÀ TRƯỜNG
        </div>
      </aside>

      {/* Cột phải — Form Panel */}
      <main className="lg:col-span-8 flex items-center justify-center p-page-mobile md:p-page-desktop bg-surface">
        <div className={`w-full max-w-md flex flex-col ${alert ? 'gap-6' : 'gap-8'}`}>
          {/* Header gọn trên Mobile */}
          <div className="flex lg:hidden items-center gap-3">
            <div className="w-9 h-9 rounded bg-primary-navy flex items-center justify-center shrink-0">
              <svg
                className="w-5 h-5 text-on-primary-navy"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20" />
              </svg>
            </div>
            <div className="flex flex-col">
              <span className="text-title-md text-text-primary">
                Sổ liên lạc điện tử
              </span>
              <span className="text-label-sm text-text-secondary">
                Kết nối cùng gia đình
              </span>
            </div>
          </div>

          {/* Tiêu đề form */}
          <div className="flex flex-col gap-1.5">
            <h1 className="text-headline-lg text-text-primary">Đăng nhập</h1>
            <p className="text-body-md text-text-secondary">
              Sử dụng tài khoản do nhà trường cung cấp.
            </p>
          </div>

          {/* Banner thông báo (S-AUTH-INVALID / S-401 / Lỗi mạng / Khóa) */}
          {alert && (
            <div
              role="alert"
              className={`rounded p-4 border flex items-start gap-3 ${
                alert.variant === 'warning'
                  ? 'bg-warning-soft border-warning/30 text-on-warning-soft'
                  : 'bg-danger-soft border-danger/30 text-on-danger-soft'
              }`}
            >
              {alert.variant === 'warning' ? (
                <Clock className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />
              ) : (
                <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />
              )}
              <div className="flex flex-col gap-1">
                <p className="text-body-strong">{alert.title}</p>
                <p className="text-body-md">{alert.message}</p>
              </div>
            </div>
          )}

          {/* Form đăng nhập */}
          <form onSubmit={onSubmit} autoComplete="on" noValidate className="flex flex-col gap-5">
            {/* Email */}
            <div className="flex flex-col gap-1.5">
              <label htmlFor="login-email" className="text-label-md text-text-primary">
                Email <span className="text-danger">*</span>
              </label>
              <input
                ref={emailRef}
                id="login-email"
                name="email"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => onEmailChange(e.target.value)}
                aria-invalid={emailError ? 'true' : undefined}
                aria-describedby={emailError ? 'login-email-error' : undefined}
                placeholder="name@actvn.edu.vn"
                className={`h-control-height w-full px-3 rounded bg-surface text-body-md text-text-primary placeholder:text-text-muted focus:outline-none ${
                  emailError
                    ? 'border-2 border-danger'
                    : 'border border-border-strong focus:border-2 focus:border-primary-navy'
                }`}
              />
              {emailError && typeof emailError === 'string' && (
                <p id="login-email-error" className="text-label-sm text-danger">
                  {emailError}
                </p>
              )}
            </div>

            {/* Mật khẩu */}
            <div className="flex flex-col gap-1.5">
              <label htmlFor="login-password" className="text-label-md text-text-primary">
                Mật khẩu <span className="text-danger">*</span>
              </label>
              <div className="relative">
                <input
                  ref={passwordRef}
                  id="login-password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => onPasswordChange(e.target.value)}
                  aria-invalid={passwordError ? 'true' : undefined}
                  aria-describedby={passwordError ? 'login-password-error' : undefined}
                  placeholder={isSessionExpired ? 'Nhập lại mật khẩu' : ''}
                  className={`h-control-height w-full pl-3 pr-16 rounded bg-surface text-body-md text-text-primary placeholder:text-text-muted focus:outline-none ${
                    passwordError
                      ? 'border-2 border-danger'
                      : 'border border-border-strong focus:border-2 focus:border-primary-navy'
                  }`}
                />
                <button
                  type="button"
                  onClick={onTogglePassword}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-label-md text-primary-blue hover:text-primary-blue-hover cursor-pointer"
                >
                  {showPassword ? 'Ẩn' : 'Hiện'}
                </button>
              </div>
              {passwordError && typeof passwordError === 'string' && (
                <p id="login-password-error" className="text-label-sm text-danger">
                  {passwordError}
                </p>
              )}
            </div>

            {/* Nút Submit */}
            <button
              type="submit"
              disabled={isSubmitting || isLocked}
              className="w-full h-control-height rounded bg-primary-blue hover:bg-primary-blue-hover text-on-primary-blue text-body-strong transition-colors focus:outline-none focus:ring-2 focus:ring-primary-navy disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer mt-1"
            >
              {submitLabel}
            </button>
          </form>

          {/* Dòng hỗ trợ */}
          <p className="text-label-md text-text-secondary text-center">
            Cần hỗ trợ tài khoản? Vui lòng liên hệ nhà trường.
          </p>
        </div>
      </main>
    </div>
  );
}
