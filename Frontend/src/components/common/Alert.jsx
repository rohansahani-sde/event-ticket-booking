import { Check, X } from 'lucide-react';

const VARIANT_CONFIG = {
  error: {
    container: 'bg-danger-bg border-danger-border text-danger',
    dismissButton: 'text-danger hover:bg-danger-border/40 focus-visible:ring-danger',
    showCheck: false,
    role: 'alert',
  },
  success: {
    container: 'bg-success-bg border-success-border text-success',
    dismissButton: 'text-success hover:bg-success-border/40 focus-visible:ring-accent',
    showCheck: true,
    role: 'status',
  },
  neutral: {
    container: 'bg-status-cancelled-bg border-status-cancelled-border text-status-cancelled-text',
    dismissButton: 'text-status-cancelled-text hover:bg-border/50 focus-visible:ring-accent',
    showCheck: false,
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

  const { container, dismissButton, showCheck, role } =
    VARIANT_CONFIG[variant] || VARIANT_CONFIG.error;

  return (
    <div
      role={role}
      className={`flex items-start gap-2.5 rounded-lg border px-3.5 py-2.5 text-left text-sm ${container} ${className}`.trim()}
    >
      {showCheck && (
        <Check size={16} strokeWidth={1.75} className="mt-0.5 shrink-0" aria-hidden="true" />
      )}
      <div className="min-w-0 flex-1 leading-5 break-words">{children}</div>
      {onDismiss && (
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Dismiss message"
          className={`inline-flex h-10 w-10 -my-2 -mr-2 shrink-0 items-center justify-center rounded-lg transition-colors focus-visible:outline-none focus-visible:ring-2 cursor-pointer ${dismissButton}`}
        >
          <X size={16} strokeWidth={1.75} aria-hidden="true" />
        </button>
      )}
    </div>
  );
}

export default Alert;
