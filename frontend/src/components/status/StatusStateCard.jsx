
const VARIANT_STYLES = {
  danger: {
    iconWrap: 'bg-danger-soft border border-danger/30 text-on-danger-soft',
    badge: 'bg-danger-soft border border-danger/30 text-on-danger-soft',
  },
  warning: {
    iconWrap: 'bg-warning-soft border border-warning/30 text-on-warning-soft',
    badge: 'bg-warning-soft border border-warning/30 text-on-warning-soft',
  },
  info: {
    iconWrap: 'bg-info-soft border border-info/30 text-on-info-soft',
    badge: 'bg-info-soft border border-info/30 text-on-info-soft',
  },
  neutral: {
    iconWrap: 'bg-soft-blue border border-border-strong text-on-soft-blue',
    badge: 'bg-soft-blue border border-border-strong text-on-soft-blue',
  },
};

/**
 * Thẻ hiển thị trạng thái dùng chung cho các màn hình lỗi (S-403, S-NETWORK)
 * và trạng thái trống (S-EMPTY).
 */
export function StatusStateCard({
  variant = 'neutral',
  icon,
  badge,
  title,
  description,
  primaryAction,
  secondaryAction,
  className = '',
}) {
  const styles = VARIANT_STYLES[variant] ?? VARIANT_STYLES.neutral;

  return (
    <div
      className={`bg-surface border border-border rounded-md shadow-sm flex flex-col items-center justify-center text-center gap-5 ${className}`}
    >
      {icon && (
        <div
          className={`w-14 h-14 rounded-full flex items-center justify-center shrink-0 ${styles.iconWrap}`}
          aria-hidden="true"
        >
          {icon}
        </div>
      )}

      {badge && (
        <span
          className={`inline-flex items-center px-3 py-1 rounded-full text-body-md tabular-nums ${styles.badge}`}
        >
          {badge}
        </span>
      )}

      <div className="flex flex-col items-center gap-2">
        {title && <h2 className="text-headline-md text-text-primary">{title}</h2>}
        {description && (
          <p className="text-body-md text-text-secondary max-w-md">{description}</p>
        )}
      </div>

      {(primaryAction || secondaryAction) && (
        <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
          {primaryAction && (
            <button
              type="button"
              onClick={primaryAction.onClick}
              className="h-control-height px-5 rounded bg-primary-blue hover:bg-primary-blue-hover text-on-primary-blue text-body-strong inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              {primaryAction.icon}
              <span>{primaryAction.label}</span>
            </button>
          )}

          {secondaryAction && (
            <button
              type="button"
              onClick={secondaryAction.onClick}
              className="h-control-height px-5 rounded bg-soft-blue hover:bg-soft-blue/80 border border-border-strong text-text-primary text-body-strong inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              {secondaryAction.icon}
              <span>{secondaryAction.label}</span>
            </button>
          )}
        </div>
      )}
    </div>
  );
}
