// Coming back to the home page from another page puts you exactly where you
// left it. The home page saves its scroll position as you leave, and the back
// links on the other pages open `/?return=<section>`, which restores it (or,
// if you never were on the home page this visit, jumps to that section).

const storeKey = "portfolio-home-scroll";

export const homeReturnUrl = (section: string) => `/?return=${section}`;

/** Call once on the home page: remembers where you were when you leave. */
export function rememberHomeScroll() {
  addEventListener("pagehide", () => {
    try {
      sessionStorage.setItem(storeKey, String(Math.round(scrollY)));
    } catch {
      /* Then the section is the fallback. */
    }
  });
}

function savedScroll() {
  try {
    const value = sessionStorage.getItem(storeKey);
    return value === null ? undefined : Number(value);
  } catch {
    return undefined;
  }
}

/** The section named by `?return=`, if this load is a return to home. */
export function returnSection() {
  return new URLSearchParams(location.search).get("return");
}

/**
 * True when this load came from the browser's back or forward button, or
 * from a refresh: either way the page reopens where it was left.
 */
export function isHistoryLoad() {
  const navigation = performance.getEntriesByType("navigation")[0] as
    PerformanceNavigationTiming | undefined;
  return navigation?.type === "back_forward" || navigation?.type === "reload";
}

/**
 * Puts the page back where you left it. Call right after the first render,
 * while the page is laid out but not yet painted.
 */
export function restoreHomeScroll(section: string | null) {
  history.scrollRestoration = "manual";
  if (section) {
    try {
      history.replaceState(history.state, "", "/");
    } catch {
      /* The address just keeps its ?return. */
    }
  }

  const target = () => {
    const saved = savedScroll();
    if (saved !== undefined) return saved;
    const element = section && document.getElementById(section);
    if (!element) return 0;
    const margin = parseFloat(getComputedStyle(element).scrollMarginTop) || 0;
    return element.getBoundingClientRect().top + scrollY - margin;
  };

  // Settle again when web fonts nudge the layout and when a page rendered
  // ahead of time is actually shown, unless the visitor has moved already.
  let moved = false;
  const stop = () => (moved = true);
  for (const type of ["wheel", "touchstart", "pointerdown", "keydown"]) {
    addEventListener(type, stop, { once: true, passive: true });
  }
  const settle = () => {
    if (!moved) scrollTo({ top: target(), behavior: "instant" });
  };
  settle();
  void document.fonts.ready.then(settle);
  document.addEventListener("prerenderingchange", settle, { once: true });
  addEventListener("pageshow", settle, { once: true });
}
