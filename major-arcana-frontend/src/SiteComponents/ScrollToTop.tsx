import { useLayoutEffect, useRef } from 'react';
import { useLocation, useNavigationType } from 'react-router-dom';

// Starts each newly opened page at its top, or at the part its link names. Going back is left to the browser.
function ScrollToTop() {
  const { pathname, hash } = useLocation();
  // A ref, so that only a new page scrolls, not another way of reaching this one.
  const latestType = useNavigationType();
  const navigationType = useRef(latestType);
  navigationType.current = latestType;

  useLayoutEffect(() => {
    if (navigationType.current === 'POP') return;
    const part = hash && document.getElementById(hash.slice(1));
    if (part) part.scrollIntoView();
    else window.scrollTo(0, 0);
    // The link that led here is often gone, so keyboards and screen readers start at the new page.
    document.querySelector<HTMLElement>('.site-main')?.focus({ preventScroll: true });
  }, [pathname, hash]);

  return null;
}

export default ScrollToTop;
