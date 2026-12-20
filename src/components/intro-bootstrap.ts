import { IBADAN_ROUTE, PLAYGROUND_PREFIX } from './site-routes'

// Shared with the parser-time decision so the client and early paint agree.
export const INTRO_STORAGE_KEY = 'akanni-intro-seen'
export const INTRO_ATTRIBUTE = 'data-ray-intro'
export const INTRO_PRIME_BUDGET = 1450

// Runs synchronously in <head>, before the browser can paint the portfolio.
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

// Critical only: keep server-rendered content out of the first frame before
// the app stylesheet and the React intro are ready. No JS means no gate.
export const introCriticalStyles = `
  @media (prefers-reduced-motion: no-preference) {
    html[data-ray-intro] { overflow: hidden; }
    html[data-ray-intro="primed"] body,
    html[data-ray-intro="primed"] { background: #0b0b0b; }
    html[data-ray-intro="primed"] body::before {
      content: ""; position: fixed; inset: 0; z-index: 1001; pointer-events: none;
      background: url("/brand/rayab/rayab_icon.svg") clamp(18px, 4.4vw, 76px) max(20px, env(safe-area-inset-top)) / 35px 35px no-repeat, #0b0b0b;
    }
    html[data-ray-intro="primed"] .site-content,
    html[data-ray-intro="playing"] .site-content,
    html[data-ray-intro] .skip-link { visibility: hidden; }
  }
  @media (prefers-reduced-motion: no-preference) and (max-width: 620px) and (orientation: portrait) {
    html[data-ray-intro="primed"] body::before { background-size: 27px 27px; }
  }
`
