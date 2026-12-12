import { useId } from 'react';

/**
 * Accessible form input with label and inline validation error support.
 */
export function Input({
  id,
  label,
  labelClassName = '',
  type = 'text',
  error,
  className = '',
  ...props
}) {
  const generatedId = useId();
  const inputId = id || generatedId;
  const errorId = `${inputId}-error`;

  return (
    <div className="min-w-0 w-full text-left">
      {label && (
        <label
          htmlFor={inputId}
          className={`mb-1.5 block text-sm font-medium text-ink ${labelClassName}`.trim()}
        >
          {label}
        </label>
      )}
      <input
        id={inputId}
        type={type}
        aria-invalid={error ? 'true' : undefined}
        aria-describedby={error ? errorId : undefined}
        className={`h-10 min-w-0 w-full rounded-lg border bg-surface px-3 text-sm text-ink placeholder:text-muted transition-colors focus:outline-none focus:ring-2 disabled:cursor-not-allowed disabled:bg-disabled-bg disabled:text-disabled-text ${
          error
            ? 'border-danger focus:border-danger focus:ring-danger/20'
            : 'border-input-border focus:border-accent focus:ring-accent/20'
        } ${className}`.trim()}
        {...props}
      />
      {error && (
        <p id={errorId} className="mt-1.5 text-xs text-danger">
          {error}
        </p>
      )}
    </div>
  );
}

export default Input;
