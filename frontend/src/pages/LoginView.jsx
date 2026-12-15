import { AlertCircle, Clock } from 'lucide-react';

function AppBrandLogo({ size = 32 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 36 36"
      fill="none"
      aria-hidden="true"
      className="shrink-0"
    >
      <rect width="36" height="36" rx="8" fill="#FFFFFF" fillOpacity="0.14" />
      <path
        d="M8 17L18 10L28 17"
        stroke="#FFFFFF"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M11 19V25.5C11 26.05 11.45 26.5 12 26.5H18V19.5L11 19Z"
        fill="#93C5FD"
      />
      <path
        d="M25 19V25.5C25 26.05 24.55 26.5 24 26.5H18V19.5L25 19Z"
        fill="#FFFFFF"
      />
    </svg>
  );
}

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
    <div className="min-h-screen flex flex-col md:grid md:grid-cols-12 bg-surface">
      {/* Mobile (< md) — Khung xanh trên đỉnh */}
      <header className="md:hidden bg-primary-navy text-on-primary-navy px-6 pt-7 pb-6 flex flex-col gap-5">
        <div className="flex items-center gap-3">
          <AppBrandLogo size={32} />
          <div className="min-w-0">
            <div className="font-title text-headline-md text-on-primary-navy leading-tight">
              Sổ liên lạc điện tử
            </div>
            <div className="font-label text-title-md text-on-navy-secondary mt-0.5">
              Kết nối cùng gia đình
            </div>
          </div>
        </div>
        <p className="text-headline-md text-on-primary-navy">
          Gia đình và nhà trường, cùng theo sát việc học.
        </p>
      </header>

      {/* Tablet & Laptop (>= md) — Khung xanh cạnh bên, tỷ lệ 4:8 đồng nhất */}
      <aside className="hidden md:flex md:col-span-4 bg-primary-navy text-on-primary-navy p-5 lg:p-page-desktop flex-col justify-between min-h-screen">
        <div className="flex items-center gap-3 min-w-0">
          <AppBrandLogo size={32} />
          <div className="min-w-0">
            <div className="font-title text-title-md text-on-primary-navy leading-tight">
              Sổ liên lạc điện tử
            </div>
            <div className="font-label text-label-sm text-on-navy-secondary mt-0.5">
              Kết nối cùng gia đình
            </div>
          </div>
        </div>

        <div className="max-w-md my-auto py-8 flex flex-col gap-4 lg:gap-5">
          <h2 className="text-headline-md lg:text-headline-lg text-on-primary-navy">
            Gia đình và nhà trường, cùng theo sát việc học.
          </h2>
          <p className="text-body-md text-on-navy-secondary">
            Một nơi để xem kết quả, theo dõi điểm danh và trao đổi thông tin nghỉ học.
          </p>
          <div className="h-px w-full bg-on-navy-secondary/25" />
          <p className="text-body-md font-medium text-on-primary-navy">
            Thông tin đúng người. Việc cần làm rõ ràng.
          </p>
        </div>

        <div className="text-label-sm uppercase tracking-wider text-on-navy-secondary">
          CỔNG KẾT NỐI PHỤ HUYNH VÀ NHÀ TRƯỜNG
        </div>
      </aside>

      {/* Form Panel — Căn giữa màn hình trên cả Mobile, Tablet & Laptop */}
      <main className="flex-1 md:col-span-8 flex items-center justify-center px-6 py-8 md:p-page-desktop bg-surface">
        <div className={`w-full max-w-md flex flex-col ${alert ? 'gap-6' : 'gap-7'}`}>
          <div className="flex flex-col gap-1.5">
            <h1 className="text-headline-lg text-text-primary">Đăng nhập</h1>
            <p className="text-body-md text-text-secondary">
              Sử dụng tài khoản do nhà trường cung cấp.
            </p>
          </div>

          {alert && (
            <div
              role="alert"
              className={`rounded p-4 border flex items-start gap-3 ${alert.variant === 'warning'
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

          <form onSubmit={onSubmit} autoComplete="on" noValidate className="flex flex-col gap-5">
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
                className={`h-control-height w-full px-3 rounded bg-surface text-body-md text-text-primary placeholder:text-text-muted focus:outline-none ${emailError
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
                  className={`h-control-height w-full pl-3 pr-16 rounded bg-surface text-body-md text-text-primary placeholder:text-text-muted focus:outline-none ${passwordError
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

            <button
              type="submit"
              disabled={isSubmitting || isLocked}
              className="w-full h-control-height rounded bg-primary-blue hover:bg-primary-blue-hover text-on-primary-blue text-body-strong transition-colors focus:outline-none focus:ring-2 focus:ring-primary-navy disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer mt-1"
            >
              {submitLabel}
            </button>
          </form>

          <p className="text-label-md text-text-secondary text-center">
            Cần hỗ trợ tài khoản? Vui lòng liên hệ nhà trường.
          </p>
        </div>
      </main>
    </div>
  );
}