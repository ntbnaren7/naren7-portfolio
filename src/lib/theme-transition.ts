type ViewTransitionDocument = Document & {
  startViewTransition?: (update: () => void) => {
    finished: Promise<void>;
  };
};

/**
 * Applies a theme change as a plain, smooth crossfade: the page is
 * snapshotted, the theme switches underneath with every CSS transition off,
 * and the new snapshot fades in over the old one (see
 * styles/theme-transition.css). Browsers without View Transitions, and
 * visitors who prefer reduced motion, get an instant switch.
 */
export function transitionTheme(update: () => void) {
  const root = document.documentElement;
  const doc = document as ViewTransitionDocument;
  const reducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)",
  ).matches;

  root.classList.add("theme-switching");
  const done = () => root.classList.remove("theme-switching");

  if (reducedMotion || !doc.startViewTransition) {
    update();
    // Let the new colours paint before transitions are re-enabled.
    requestAnimationFrame(() => requestAnimationFrame(done));
    return;
  }

  doc.startViewTransition(update).finished.finally(done);
}
