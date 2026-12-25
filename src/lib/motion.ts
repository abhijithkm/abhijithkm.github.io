/**
 * True when the page is driven by automation (puppeteer prerender, bots).
 * Entrance animations pass `initial={false}` in that case so elements render
 * directly in their final state — prerendered HTML then bakes in visible
 * content instead of an opacity-0 first frame.
 */
export const isAutomated =
  typeof navigator !== "undefined" && navigator.webdriver === true;

const prerendered = document.getElementById("root")?.childElementCount ? window.location.pathname : null;

/**
 * True when this page's content must simply be there: for the prerenderer, and
 * on a page that arrived prerendered, where an entrance would hide text the
 * visitor is already reading.
 */
export const skipEntrance = () => isAutomated || window.location.pathname === prerendered;

/** House easing: leaves at once, settles slowly. Same curve as --ease-out-soft in index.css. */
export const EASE_OUT = [0.22, 1, 0.36, 1] as const;

export const prefersReducedMotion = () =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;
