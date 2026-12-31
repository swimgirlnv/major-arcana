import { useEffect } from 'react';

const SITE = 'Major Arcana';

// Names the browser tab after the page, for tabs, bookmarks and screen readers.
export function usePageTitle(title: string) {
  useEffect(() => {
    document.title = `${title} · ${SITE}`;
    return () => {
      document.title = SITE;
    };
  }, [title]);
}
