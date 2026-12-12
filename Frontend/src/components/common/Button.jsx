/**
 * Reusable button component adhering to the Eventix design system.
 */
const VARIANT_CLASSES = {
  primary:
    'bg-accent text-white enabled:hover:bg-accent-hover focus-visible:ring-accent',
  secondary:
    'bg-surface text-ink border border-border enabled:hover:bg-neutral-bg focus-visible:ring-accent',
  danger:
    'bg-danger text-white enabled:hover:bg-danger-hover focus-visible:ring-danger',
  'danger-secondary':
    'bg-surface text-danger border border-border enabled:hover:bg-danger-bg enabled:hover:border-danger-border focus-visible:ring-danger',
};

const SIZE_CLASSES = {
  md: 'h-10 px-4 text-sm',
  sm: 'h-10 px-3 text-xs',
};

export function Button({
  children,
  type = 'button',
  variant = 'primary',
  size = 'md',
  disabled = false,
  loading = false,
  className = '',
  ...props
}) {
  const variantStyle = VARIANT_CLASSES[variant] || VARIANT_CLASSES.primary;
  const sizeStyle = SIZE_CLASSES[size] || SIZE_CLASSES.md;
  const isDisabled = disabled || loading;

  return (
    <button
      type={type}
      disabled={isDisabled}
      className={`inline-flex items-center justify-center rounded-lg font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-bg disabled:cursor-not-allowed disabled:border disabled:border-border disabled:bg-neutral-bg disabled:text-muted cursor-pointer ${sizeStyle} ${variantStyle} ${className}`.trim()}
      {...props}
    >
      {children}
    </button>
  );
}

export default Button;
