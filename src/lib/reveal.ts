// Content arrives the way it does on Mohan's site (github.com/igmoni/devfolio-v2,
// its Reveal component): each block fades in while rising 18px, over 0.7s, the
// first time it comes into view, with blocks that arrive together staggered
// 0.1s apart. The hidden state and the motion live in global.css; the head of
// every page adds `reveal-ready` to <html> so nothing shows before it starts.

/** What rises in: the home page's sections, and the items on the other pages.
 * global.css hides the same list until each one is revealed; keep them in step. */
const revealTargets = [
  "#top > :is(.me, .portfolio-section, footer)",
  ".blog-column .section-heading",
  ".blog-column :is(.hk-tile, .project-card, .highlight-card, .bd-toc > li)",
  ".blog-column :is(.blog-post-header, .blog-post-body, .blog-post-footer)",
].join(", ");

const stepMs = 100;
const maxDelayMs = 500;

type PrerenderDocument = Document & { prerendering?: boolean };

/** Resolves once the page is on screen and the hello intro has finished. */
function whenShown() {
  const root = document.documentElement;
  const shown = new Promise<void>((resolve) => {
    if (!(document as PrerenderDocument).prerendering) resolve();
    else
      document.addEventListener("prerenderingchange", () => resolve(), {
        once: true,
      });
  });
  return shown.then(
    () =>
      new Promise<void>((resolve) => {
        if (!root.classList.contains("intro-playing")) return resolve();
        const watch = new MutationObserver(() => {
          if (root.classList.contains("intro-playing")) return;
          watch.disconnect();
          resolve();
        });
        watch.observe(root, { attributes: true, attributeFilter: ["class"] });
      }),
  );
}

function reveal(element: Element, delay: number) {
  (element as HTMLElement).style.setProperty("--reveal-delay", `${delay}ms`);
  element.setAttribute("data-revealed", "");
}

/** Starts the reveal for whatever the page has rendered. Call after render. */
export function startReveal() {
  const root = document.documentElement;
  if (!root.classList.contains("reveal-ready")) return;
  root.dataset.revealStarted = "";

  void whenShown().then(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        const arriving = entries
          .filter((entry) => entry.isIntersecting)
          .map((entry) => entry.target)
          .sort((a, b) =>
            a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING
              ? -1
              : 1,
          );
        arriving.forEach((element, index) => {
          observer.unobserve(element);
          reveal(element, Math.min(index * stepMs, maxDelayMs));
        });
      },
      // A block reveals once it is a little way into the screen. This is
      // measured from the bottom edge rather than as a share of the block, so
      // a block taller than the screen (a long post) still reveals.
      { rootMargin: "0px 0px -10% 0px" },
    );
    const watch = (scope: ParentNode) => {
      scope.querySelectorAll(revealTargets).forEach((element) => {
        if (!element.hasAttribute("data-revealed")) observer.observe(element);
      });
    };
    watch(document);
    // Content that renders later (loaded posts, live data) joins in too,
    // checked at most once a frame.
    let queued = false;
    new MutationObserver(() => {
      if (queued) return;
      queued = true;
      requestAnimationFrame(() => {
        queued = false;
        watch(document);
      });
    }).observe(document.getElementById("root") ?? document.body, {
      childList: true,
      subtree: true,
    });
  });
}
