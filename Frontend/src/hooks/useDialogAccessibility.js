import { useEffect } from 'react';

/**
 * Shared accessibility behavior for modal dialogs: initial focus, focus restoration,
 * body scroll lock, and Escape-key dismissal.
 */
export function useDialogAccessibility({ isOpen, initialFocusRef, onClose, disabled = false }) {
  useEffect(() => {
    if (!isOpen) {
      return undefined;
    }

    const previousFocusedElement = document.activeElement;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const focusTimer = window.setTimeout(() => {
      initialFocusRef?.current?.focus();
    }, 0);

    return () => {
      window.clearTimeout(focusTimer);
      document.body.style.overflow = previousOverflow;
      if (previousFocusedElement && typeof previousFocusedElement.focus === 'function') {
        previousFocusedElement.focus();
      }
    };
  }, [isOpen, initialFocusRef]);

  useEffect(() => {
    if (!isOpen) {
      return undefined;
    }

    const handleKeyDown = (event) => {
      if (event.key === 'Escape' && !disabled) {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, disabled, onClose]);
}

export default useDialogAccessibility;
