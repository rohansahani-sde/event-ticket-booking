import { useEffect } from 'react';

/**
 * Sets the browser document title for the active page.
 */
export function useDocumentTitle(title) {
  useEffect(() => {
    document.title = title ? `${title} | Eventix` : 'Eventix';
  }, [title]);
}

export default useDocumentTitle;
