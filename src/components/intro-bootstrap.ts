import { IBADAN_ROUTE, PLAYGROUND_PREFIX } from './site-routes'

// Shared with the parser-time decision so the client and early paint agree.
export const INTRO_STORAGE_KEY = 'akanni-intro-seen'
export const INTRO_ATTRIBUTE = 'data-ray-intro'
export const INTRO_PRIME_BUDGET = 1450
export const INTRO_RELEASE_WATCHDOG_MS = 2800

// Runs as the first child of <body>, before the browser parses the portfolio.
// Trust no storage: in restricted browsing a document can still play once.
export const introBootstrap = `(() => {
  const path = location.pathname;
  if (path === ${JSON.stringify(IBADAN_ROUTE)} || path.startsWith(${JSON.stringify(PLAYGROUND_PREFIX)}) || location.hash ||
      matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  try { if (sessionStorage.getItem(${JSON.stringify(INTRO_STORAGE_KEY)})) return; } catch {}
  const root = document.documentElement;
  const attr = ${JSON.stringify(INTRO_ATTRIBUTE)};
  root.setAttribute(attr, 'primed');
  setTimeout(() => {
    if (root.getAttribute(attr) === 'primed') root.removeAttribute(attr);
  }, ${INTRO_PRIME_BUDGET});
})();`
