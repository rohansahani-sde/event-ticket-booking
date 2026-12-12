import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';

const VARIANT_CONFIG = {
  error: {
    container: 'bg-danger-bg border-danger-border text-danger',
    dismissButton: 'text-danger hover:bg-danger-border/40 focus-visible:ring-danger',
    Icon: AlertCircle,
    role: 'alert',
  },
  success: {
    container: 'bg-success-bg border-success-border text-success',
    dismissButton: 'text-success hover:bg-success-border/40 focus-visible:ring-accent',
    Icon: CheckCircle2,
    role: 'status',
  },
  neutral: {
    container: 'bg-neutral-bg border-neutral-border text-neutral-status',
    dismissButton: 'text-neutral-status hover:bg-neutral-border/50 focus-visible:ring-accent',
    Icon: Info,
    role: 'status',
  },
};

/**
 * Inline status banner for form errors, confirmations, and neutral notices.
 */
export function Alert({ variant = 'error', onDismiss, children, className = '' }) {
  if (!children) {
    return null;
  }

  const { container, dismissButton, Icon, role } =
    VARIANT_CONFIG[variant] || VARIANT_CONFIG.error;

  return (
    <div
      role={role}
      className={`flex items-start gap-2.5 rounded-lg border px-3.5 py-2.5 text-left text-sm ${container} ${className}`.trim()}
    >
      <Icon size={18} strokeWidth={1.75} className="mt-0.5 shrink-0" aria-hidden="true" />
      <div className="min-w-0 flex-1 leading-5 break-words">{children}</div>
      {onDismiss && (
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Dismiss message"
          className={`inline-flex h-10 w-10 -my-2 -mr-2 shrink-0 items-center justify-center rounded-lg transition-colors focus-visible:outline-none focus-visible:ring-2 cursor-pointer ${dismissButton}`}
        >
          <X size={18} strokeWidth={1.75} aria-hidden="true" />
        </button>
      )}
    </div>
  );
}

export default Alert;
