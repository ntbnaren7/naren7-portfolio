import { readdirSync, existsSync } from "node:fs";
import type { Plugin } from "vite";

/*
 * Every page's <head> starts with the same three scripts. They live here once
 * and are written into each HTML shell where it says <!-- page-head -->.
 *
 * 1. Speculation rules: the pages are static and known, so the browser renders
 *    them in the background ahead of the click and opens them already drawn.
 *    A subpage also prerenders its own way back home, `/?return=<section>`.
 * 2. Page transitions and the content reveal (see global.css).
 * 3. The saved light theme, applied before the first paint so light-mode
 *    visitors don't see a dark flash.
 */

const archives = ["projects", "hackathons", "highlights", "blogs"];

/** The home section a page's back link returns to, or null on the home page. */
function returnSection(path: string) {
  const top = path.split("/").filter(Boolean)[0];
  return top && archives.includes(top) ? top : null;
}

function speculationRules(path: string) {
  const section = returnSection(path);
  const urls = archives.map((name) => `"/${name}/"`);
  if (section) urls.push(`"/?return=${section}"`);
  return `<script type="speculationrules">
      {
        "prerender": [
          {
            "urls": [${urls.join(", ")}],
            "eagerness": "eager"
          },
          { "where": { "href_matches": "/blogs/*" }, "eagerness": "moderate" }
        ]
      }
    </script>`;
}

const revealScript = `<script>
      (function () {
        var html = document.documentElement;

        // Content rises in as it comes into view (src/lib/reveal.ts). Hide it
        // from the first paint; if that script never starts, show it anyway.
        if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
          html.classList.add("reveal-ready");
          setTimeout(function () {
            if (!("revealStarted" in html.dataset)) {
              html.classList.remove("reveal-ready");
            }
          }, 4000);
        }

        // A page change that would start before React has rendered this page
        // is skipped, so the old page stays up instead of an empty one fading
        // in.
        var rendered = false;
        new MutationObserver(function (_, observer) {
          var root = document.getElementById("root");
          if (root && root.firstElementChild) {
            rendered = true;
            observer.disconnect();
          }
        }).observe(document, { childList: true, subtree: true });
        addEventListener("pagereveal", function (event) {
          if (event.viewTransition && !rendered) {
            event.viewTransition.skipTransition();
          }
        });
      })();
    </script>`;

const themeScript = `<script>
      try {
        if (localStorage.getItem("portfolio-theme") === "light") {
          document.documentElement.dataset.theme = "light";
        }
      } catch {}
    </script>`;

export function pageHead(): Plugin {
  return {
    name: "page-head",
    transformIndexHtml(html, { path }) {
      if (!html.includes("<!-- page-head -->")) {
        throw new Error(`${path} is missing <!-- page-head --> in its <head>`);
      }
      return html.replace(
        "<!-- page-head -->",
        `<!-- The pages are static and known, so the browser renders them in the
         background ahead of the click and opens them already drawn. -->
    ${speculationRules(path)}
    <!-- Page transitions and the content reveal (see global.css). -->
    ${revealScript}
    ${themeScript}`,
      );
    },
  };
}

/** Every HTML shell: the home page, each archive, and each blog post. */
export function pageEntries(root: string) {
  const posts = readdirSync(`${root}/blogs`, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => `blogs/${entry.name}/index.html`)
    .filter((page) => existsSync(`${root}/${page}`));
  return [
    "index.html",
    ...archives.map((name) => `${name}/index.html`),
    ...posts,
  ];
}
