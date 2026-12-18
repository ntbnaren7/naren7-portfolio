// Compares how every page is drawn in your working copy against another
// commit (main by default): the computed style of every element and its
// ::before/::after, on every page, at several widths, in both themes, and
// with each of the home page's dialogs open. Use it after any CSS refactor
// that should change nothing, or to see exactly what a visual change touched.
//
//   npm run style-diff                       working copy vs main
//   npm run style-diff -- HEAD~1             vs any commit, branch or tag
//   npm run style-diff -- --widths=375,1280 --themes=dark --pages=home,blogs
//   npm run style-diff -- --no-states        skip the dialogs (faster)
//   npm run style-diff -- --ignore=--old-name,--new-name
//                                            leave out properties, e.g. a
//                                            renamed custom property
//
// It checks the other commit out into a temporary git worktree (sharing this
// checkout's node_modules and local images), builds and serves each side, and
// drives headless Google Chrome (macOS path, or set CHROME). Exits 1 when
// anything differs. Every page load starts the clock at the same moment,
// animations are paused at their start, and the live GitHub calendar and APIs
// are blocked, so the two sides only differ where the code does.
import { execFileSync, spawn } from "node:child_process";
import {
  existsSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  symlinkSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const root = new URL("..", import.meta.url).pathname.replace(/\/$/, "");
const args = process.argv.slice(2);
const option = (name, fallback) =>
  args.find((a) => a.startsWith(`--${name}=`))?.split("=")[1] ?? fallback;
const ref = args.find((a) => !a.startsWith("--")) ?? "main";
const widths = option("widths", "375,767,768,1280").split(",").map(Number);
const themes = option("themes", "dark,light").split(",");
const withStates = !args.includes("--no-states");
const ignored = new Set(option("ignore", "").split(",").filter(Boolean));
const chromePath =
  process.env.CHROME ??
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";

const posts = JSON.parse(
  readFileSync(join(root, "src/data/blog-posts.json"), "utf8"),
);
const allPages = {
  home: "/",
  projects: "/projects/",
  hackathons: "/hackathons/",
  highlights: "/highlights/",
  blogs: "/blogs/",
  ...Object.fromEntries(posts.map((p) => [p.slug, `/blogs/${p.slug}/`])),
};
const pageNames = option("pages", Object.keys(allPages).join(",")).split(",");

// The home page's dialogs: how to open each one.
const states = {
  "command menu": `document.dispatchEvent(new KeyboardEvent("keydown", { key: "k", metaKey: true, bubbles: true }))`,
  resume: `document.querySelector(".me-resume").click()`,
  subscribe: `document.querySelector(".blog-section .notify-button").click()`,
  hackathon: `document.querySelector("button.hk-tile").click()`,
  experience: `(() => { const a = document.querySelector(".xp-arrow"); (a.closest("button, a, [role=button]") ?? a).click(); })()`,
};

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const children = [];
const temporary = [];
let worktree;

function cleanUp() {
  for (const child of children) child.kill();
  for (const dir of temporary) rmSync(dir, { recursive: true, force: true });
  if (worktree) {
    try {
      execFileSync("git", ["worktree", "remove", "--force", worktree], {
        cwd: root,
        stdio: "ignore",
      });
    } catch {}
    rmSync(worktree, { recursive: true, force: true });
  }
}
process.on("SIGINT", () => {
  cleanUp();
  process.exit(130);
});

// ---------- The two sides ----------

function checkOut() {
  const dir = mkdtempSync(join(tmpdir(), "style-diff-"));
  rmSync(dir, { recursive: true });
  execFileSync("git", ["worktree", "add", "--detach", dir, ref], {
    cwd: root,
    stdio: "ignore",
  });
  // Share what git doesn't hold: dependencies, images and the resume.
  for (const path of ["node_modules", "public/images", "public/resume"]) {
    if (existsSync(join(root, path)) && !existsSync(join(dir, path)))
      symlinkSync(join(root, path), join(dir, path));
  }
  return dir;
}

// Each side is built for production and served with `vite preview`: no dev
// server, so nothing reloads mid-run, and it matches what goes live.
async function serve(cwd, port) {
  const vite = join(root, "node_modules/.bin/vite");
  const outDir = mkdtempSync(join(tmpdir(), "style-diff-dist-"));
  temporary.push(outDir);
  try {
    execFileSync(
      vite,
      ["build", "--outDir", outDir, "--emptyOutDir", "--logLevel", "error"],
      {
        cwd,
        stdio: ["ignore", "ignore", "pipe"],
      },
    );
  } catch (error) {
    throw new Error(`Building ${cwd} failed:\n${error.stderr}`);
  }
  const preview = spawn(
    vite,
    [
      "preview",
      "--outDir",
      outDir,
      "--host",
      "127.0.0.1",
      "--port",
      String(port),
      "--strictPort",
    ],
    { cwd, stdio: "ignore" },
  );
  children.push(preview);
  const url = `http://127.0.0.1:${port}`;
  for (let i = 0; i < 100; i++) {
    try {
      if ((await fetch(url)).ok) return url;
    } catch {}
    await sleep(200);
  }
  throw new Error(
    `The preview server for ${cwd} did not start on port ${port}.`,
  );
}

// ---------- Chrome ----------

// Chrome is driven over its DevTools pipe (file descriptors 3 and 4), which
// needs no WebSocket client and so runs on any Node version.
async function launchChrome() {
  const profile = mkdtempSync(join(tmpdir(), "style-diff-chrome-"));
  const chrome = spawn(
    chromePath,
    [
      "--headless=new",
      "--hide-scrollbars",
      "--remote-debugging-pipe",
      `--user-data-dir=${profile}`,
      "about:blank",
    ],
    { stdio: ["ignore", "ignore", "ignore", "pipe", "pipe"] },
  );
  children.push(chrome);
  temporary.push(profile);
  chrome.on("error", () => {});
  const [input, output] = [chrome.stdio[3], chrome.stdio[4]];
  let id = 0;
  let session;
  const pending = new Map();
  const listeners = new Map();
  // Messages end in a NUL byte; a large one arrives in many chunks.
  let parts = [];
  output.on("data", (chunk) => {
    let start = 0;
    let end;
    while ((end = chunk.indexOf(0, start)) >= 0) {
      parts.push(chunk.subarray(start, end));
      const message = JSON.parse(Buffer.concat(parts).toString("utf8"));
      parts = [];
      start = end + 1;
      if (pending.has(message.id)) {
        pending.get(message.id)(message);
        pending.delete(message.id);
      } else listeners.get(message.method)?.();
    }
    if (start < chunk.length) parts.push(chunk.subarray(start));
  });
  const call = (method, params = {}, sessionId) =>
    new Promise((resolve, reject) => {
      pending.set(++id, (m) =>
        m.error
          ? reject(new Error(`${method}: ${m.error.message}`))
          : resolve(m.result),
      );
      input.write(JSON.stringify({ id, method, params, sessionId }) + "\0");
    });
  const { targetId } = await call("Target.createTarget", {
    url: "about:blank",
  });
  ({ sessionId: session } = await call("Target.attachToTarget", {
    targetId,
    flatten: true,
  }));
  const send = (method, params) => call(method, params, session);
  const once = (method) =>
    new Promise((resolve) => listeners.set(method, resolve));
  const evaluate = async (expression) =>
    (
      await send("Runtime.evaluate", {
        expression,
        awaitPromise: true,
        returnByValue: true,
      })
    ).result?.value;
  return { send, once, evaluate };
}

// Runs in the page: every element's computed style, keyed by its position in
// the tree, plus each element's classes to name it in the report.
const capture = `(() => {
  // Everything the scroll reveal hides is shown in its final state, since
  // whether a block near the fold was revealed yet depends on load timing.
  document.documentElement.classList.remove("reveal-ready");
  // Transitions jump to their end; animations are held at their start.
  for (const a of document.getAnimations()) {
    try {
      if (a instanceof CSSTransition) a.finish();
      else { a.pause(); a.currentTime = 0; }
    } catch {}
  }
  const path = (el) => {
    const parts = [];
    for (; el && el !== document.documentElement; el = el.parentElement) {
      const index = el.parentElement ? [...el.parentElement.children].indexOf(el) : 0;
      parts.push(el.tagName.toLowerCase() + ":" + index);
    }
    return parts.reverse().join("/");
  };
  const styles = {};
  const names = {};
  const read = (style) => {
    const out = {};
    for (let i = 0; i < style.length; i++) out[style[i]] = style.getPropertyValue(style[i]);
    return out;
  };
  for (const el of document.body.querySelectorAll("*")) {
    const key = path(el);
    styles[key] = read(getComputedStyle(el));
    const cls = el.getAttribute("class");
    names[key] = el.tagName.toLowerCase() + (cls ? "." + cls.trim().split(/\\s+/).join(".") : "");
    for (const pseudo of ["::before", "::after"]) {
      const style = getComputedStyle(el, pseudo);
      if (style.content !== "none" && style.content !== "normal") styles[key + pseudo] = read(style);
    }
  }
  // Send only what differs from each property's most common value.
  const counts = {};
  for (const style of Object.values(styles))
    for (const name in style) {
      const c = (counts[name] ??= new Map());
      c.set(style[name], (c.get(style[name]) ?? 0) + 1);
    }
  const common = {};
  for (const name in counts) common[name] = [...counts[name]].sort((a, b) => b[1] - a[1])[0][0];
  for (const key in styles) {
    const own = {};
    for (const name in styles[key]) if (styles[key][name] !== common[name]) own[name] = styles[key][name];
    styles[key] = own;
  }
  return { common, styles, names, height: document.documentElement.scrollHeight };
})()`;

const settle = `(async () => {
  await document.fonts.ready;
  const images = [...document.images].filter((img) => !img.complete);
  await Promise.race([
    Promise.all(images.map((img) => new Promise((done) => { img.onload = img.onerror = done; }))),
    new Promise((done) => setTimeout(done, 4000)),
  ]);
  await new Promise((done) => setTimeout(done, 300));
  return true;
})()`;

// ---------- Comparing ----------

// Whether a box or any of its ancestors is display: none.
const hidden = ({ styles, common }, key) => {
  const display = (k) => styles[k] && (styles[k].display ?? common.display);
  const parts = key.split("::")[0].split("/");
  for (let i = 1; i <= parts.length; i++)
    if (display(parts.slice(0, i).join("/")) === "none") return true;
  return display(key) === "none";
};

function compare(before, after) {
  const changes = [];
  const properties = new Set([
    ...Object.keys(before.common),
    ...Object.keys(after.common),
  ]);
  if (before.height !== after.height)
    changes.push([
      "page",
      "page height",
      `${before.height}px`,
      `${after.height}px`,
    ]);
  const keys = new Set([
    ...Object.keys(before.styles),
    ...Object.keys(after.styles),
  ]);
  for (const key of keys) {
    const a = before.styles[key];
    const b = after.styles[key];
    const name =
      (after.names[key.split("::")[0]] ?? before.names[key.split("::")[0]]) +
      (key.includes("::") ? "::" + key.split("::")[1] : "");
    if (!a || !b) {
      // A box that is hidden anyway may come or go.
      if (hidden(a ? before : after, key)) continue;
      changes.push([
        name,
        "element",
        a ? "present" : "absent",
        b ? "present" : "absent",
      ]);
      continue;
    }
    if (hidden(before, key) && hidden(after, key)) continue;
    for (const property of properties) {
      // Chrome's default changes with phone emulation, not with the CSS.
      if (property === "-webkit-tap-highlight-color") continue;
      if (ignored.has(property)) continue;
      const from = a[property] ?? before.common[property];
      const to = b[property] ?? after.common[property];
      if (from !== to) changes.push([name, property, from, to]);
    }
  }
  return changes;
}

// The browser reports some values under several names. Only the first of
// each pair is shown when both change, so one edit reads as one line.
const echoes = {
  "block-size": "height",
  "inline-size": "width",
  "min-block-size": "min-height",
  "min-inline-size": "min-width",
  "max-block-size": "max-height",
  "max-inline-size": "max-width",
  "inset-block-start": "top",
  "inset-block-end": "bottom",
  "inset-inline-start": "left",
  "inset-inline-end": "right",
  "margin-block-start": "margin-top",
  "margin-block-end": "margin-bottom",
  "margin-inline-start": "margin-left",
  "margin-inline-end": "margin-right",
  "padding-block-start": "padding-top",
  "padding-block-end": "padding-bottom",
  "padding-inline-start": "padding-left",
  "padding-inline-end": "padding-right",
  "perspective-origin": "transform-origin",
};
// Properties that follow the text colour unless set on their own.
const followColor =
  /^(caret|column-rule|outline|row-rule|text-decoration|text-emphasis|-webkit-text-fill|-webkit-text-stroke|border(-(top|right|bottom|left|block-start|block-end|inline-start|inline-end))?)-color$/;

function tidy(changes) {
  const byElement = new Map();
  for (const [element, property, from, to] of changes) {
    if (!byElement.has(element)) byElement.set(element, new Map());
    byElement.get(element).set(property, [from, to]);
  }
  const out = [];
  for (const [element, properties] of byElement) {
    const same = (a, b) =>
      properties.has(b) &&
      JSON.stringify(properties.get(a)) === JSON.stringify(properties.get(b));
    const sized = properties.has("width") || properties.has("height");
    for (const [property, [from, to]] of properties) {
      if (echoes[property] && properties.has(echoes[property])) continue;
      if (followColor.test(property) && same(property, "color")) continue;
      // An element's origins move whenever its size does.
      if (sized && /^(transform|perspective)-origin$/.test(property)) continue;
      out.push([element, property, from, to]);
    }
  }
  return out;
}

// Each element's changes, merged across the pages, widths and themes where
// exactly the same changes show.
const report = new Map();
function record(where, changes) {
  const byElement = new Map();
  for (const [element, property, from, to] of tidy(changes)) {
    if (!byElement.has(element)) byElement.set(element, []);
    byElement.get(element).push([property, from, to]);
  }
  for (const [element, list] of byElement) {
    const key = JSON.stringify([element, list]);
    if (!report.has(key)) report.set(key, new Set());
    report.get(key).add(where);
  }
}

// ---------- Run ----------

let exitCode = 0;
try {
  const sha = execFileSync("git", ["rev-parse", "--short", ref], { cwd: root })
    .toString()
    .trim();
  console.log(`Comparing your working copy with ${ref} (${sha})…`);
  worktree = checkOut();
  const port = 5300 + (process.pid % 300);
  const baseUrl = await serve(worktree, port);
  const workUrl = await serve(root, port + 1);
  const { send, once, evaluate } = await launchChrome();
  await send("Page.enable");
  await send("Runtime.enable");
  await send("Network.enable");
  await send("Network.setBlockedURLs", {
    urls: [
      "*github-contributions*",
      "*api.github.com*",
      "*jogruber*",
      "*/api/*",
      "*_vercel*",
      "*vercel-insights*",
    ],
  });
  await send("Emulation.setEmulatedMedia", {
    features: [{ name: "prefers-reduced-motion", value: "no-preference" }],
  });

  const load = async (url) => {
    const loaded = once("Page.loadEventFired");
    await send("Page.navigate", { url });
    await loaded;
    await evaluate(settle);
  };
  let script;
  const visit = async (base, name, state) => {
    await load(base + allPages[name]);
    if (state) {
      await evaluate(states[state]);
      // A dialog may load its code on first use; then let it finish opening.
      const opened = await evaluate(`(async () => {
        for (let i = 0; i < 50; i++) {
          if (document.querySelector("dialog[open]")) return true;
          await new Promise((done) => setTimeout(done, 100));
        }
        return false;
      })()`);
      if (!opened)
        throw new Error(`The ${state} dialog did not open on ${base}.`);
      await evaluate(settle);
    }
    return evaluate(capture);
  };

  const total = themes.length * widths.length * pageNames.length;
  let done = 0;
  for (const theme of themes) {
    // Before any page script runs: the theme, no hello intro, no saved scroll
    // or cached calendar, and a clock that starts at noon on 1 January 2026
    // (India time) on every page load.
    if (script)
      await send("Page.removeScriptToEvaluateOnNewDocument", {
        identifier: script,
      });
    script = (
      await send("Page.addScriptToEvaluateOnNewDocument", {
        source: `
          try {
            sessionStorage.clear();
            sessionStorage.setItem("portfolio-intro-seen", "1");
            for (const key of Object.keys(localStorage)) if (key.startsWith("github-calendar")) localStorage.removeItem(key);
            localStorage.setItem("portfolio-theme", ${JSON.stringify(theme)});
          } catch {}
          const start = Date.UTC(2026, 0, 1, 6, 30);
          const RealDate = Date;
          const now = () => start + performance.now();
          globalThis.Date = class extends RealDate {
            constructor(...a) { a.length ? super(...a) : super(now()); }
            static now() { return now(); }
          };
        `,
      })
    ).identifier;

    for (const width of widths) {
      await send("Emulation.setDeviceMetricsOverride", {
        width,
        height: 900,
        deviceScaleFactor: 1,
        mobile: width < 768,
      });
      for (const name of pageNames) {
        const where = `${name} ${width} ${theme}`;
        record(
          where,
          compare(await visit(baseUrl, name), await visit(workUrl, name)),
        );
        if (withStates && name === "home") {
          for (const state of Object.keys(states))
            record(
              `home (${state}) ${width} ${theme}`,
              compare(
                await visit(baseUrl, name, state),
                await visit(workUrl, name, state),
              ),
            );
        }
        process.stdout.write(`\r${++done}/${total} pages`);
      }
    }
  }
  process.stdout.write("\n");

  if (report.size === 0) {
    console.log(`No differences from ${ref}.`);
  } else {
    exitCode = 1;
    // Most widespread first.
    const entries = [...report]
      .map(([key, places]) => [...JSON.parse(key), [...places]])
      .sort((a, b) => b[2].length - a[2].length);
    const limit = 120;
    for (const [element, list, places] of entries.slice(0, limit)) {
      const shown =
        places.slice(0, 4).join(", ") +
        (places.length > 4 ? `, +${places.length - 4} more` : "");
      console.log(`\n${element.slice(-110)}\n  in ${shown}`);
      for (const [property, from, to] of list)
        console.log(
          `  ${property}: ${String(from).slice(0, 100)}  →  ${String(to).slice(0, 100)}`,
        );
    }
    if (entries.length > limit)
      console.log(`\n…and ${entries.length - limit} more elements.`);
    const count = entries.length;
    console.log(
      `\n${count} element${count === 1 ? "" : "s"} drawn differently from ${ref}.`,
    );
  }
} catch (error) {
  console.error(`\n${error.message}`);
  exitCode = 2;
} finally {
  cleanUp();
}
process.exit(exitCode);
