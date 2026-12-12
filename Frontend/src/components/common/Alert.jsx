import { AlertCircle, CheckCircle2, Info } from 'lucide-react';

const VARIANT_CONFIG = {
  error: {
    container: 'bg-danger-bg border-danger-border text-danger',
    Icon: AlertCircle,
    role: 'alert',
  },
  success: {
    container: 'bg-success-bg border-success-border text-success',
    Icon: CheckCircle2,
    role: 'status',
  },
  neutral: {
    container: 'bg-neutral-bg border-neutral-border text-neutral-status',
    Icon: Info,
    role: 'status',
  },
};

/**
 * Inline status banner for form errors, confirmations, and neutral notices.
 */
export function Alert({ variant = 'error', children, className = '' }) {
  if (!children) {
    return null;
  }

  const { container, Icon, role } = VARIANT_CONFIG[variant] || VARIANT_CONFIG.error;

  return (
    <div
      role={role}
      className={`flex items-start gap-2.5 rounded-lg border px-3.5 py-2.5 text-left text-sm ${container} ${className}`.trim()}
    >
      <Icon size={18} strokeWidth={1.75} className="mt-0.5 shrink-0" aria-hidden="true" />
      <div className="flex-1 leading-5">{children}</div>
    </div>
  );
}

export default Alert;
