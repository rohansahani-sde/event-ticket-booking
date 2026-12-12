/**
 * Reusable button component adhering to the Eventix design system.
 */
const VARIANT_CLASSES = {
  primary:
    'bg-accent text-white hover:bg-accent-hover focus-visible:ring-accent',
  secondary:
    'bg-surface text-ink border border-border hover:bg-neutral-bg focus-visible:ring-accent',
  danger:
    'bg-danger text-white hover:bg-danger-hover focus-visible:ring-danger',
};

export function Button({
  children,
  type = 'button',
  variant = 'primary',
  disabled = false,
  loading = false,
  className = '',
  ...props
}) {
  const variantStyle = VARIANT_CLASSES[variant] || VARIANT_CLASSES.primary;
  const isDisabled = disabled || loading;

  return (
    <button
      type={type}
      disabled={isDisabled}
      className={`inline-flex h-10 items-center justify-center rounded-lg px-4 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-bg disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer ${variantStyle} ${className}`.trim()}
      {...props}
    >
      {children}
    </button>
  );
}

export default Button;
