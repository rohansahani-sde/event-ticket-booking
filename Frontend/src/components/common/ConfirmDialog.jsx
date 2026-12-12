import { useId, useRef } from 'react';
import { useDialogAccessibility } from '../../hooks/useDialogAccessibility';
import Alert from './Alert';
import Button from './Button';

/**
 * Reusable accessible confirmation dialog with loading and error support.
 */
export function ConfirmDialog({
  open,
  title,
  message,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  loadingLabel = 'Working...',
  confirmVariant = 'danger',
  loading = false,
  error = '',
  onConfirm,
  onCancel,
}) {
  const titleId = useId();
  const descriptionId = useId();
  const cancelButtonRef = useRef(null);

  useDialogAccessibility({
    isOpen: open,
    initialFocusRef: cancelButtonRef,
    onClose: onCancel,
    disabled: loading,
  });

  if (!open) {
    return null;
  }

  const handleBackdropClick = (event) => {
    if (event.target === event.currentTarget && !loading) {
      onCancel();
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-ink/40 px-4 py-6"
      onClick={handleBackdropClick}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={descriptionId}
        className="max-h-[90vh] w-full max-w-md overflow-y-auto rounded-lg border border-border bg-surface p-5 text-left sm:p-6"
      >
        <h2 id={titleId} className="text-lg font-medium leading-snug text-ink break-words">
          {title}
        </h2>

        <p id={descriptionId} className="mt-2 text-sm leading-5 text-muted break-words">
          {message}
        </p>

        {error && (
          <Alert variant="error" className="mt-4">
            {error}
          </Alert>
        )}

        <div className="mt-6 flex flex-wrap items-center justify-end gap-2">
          <Button
            ref={cancelButtonRef}
            type="button"
            variant="secondary"
            onClick={onCancel}
            disabled={loading}
          >
            {cancelLabel}
          </Button>
          <Button
            type="button"
            variant={confirmVariant}
            onClick={onConfirm}
            disabled={loading}
          >
            {loading ? loadingLabel : confirmLabel}
          </Button>
        </div>
      </div>
    </div>
  );
}

export default ConfirmDialog;
