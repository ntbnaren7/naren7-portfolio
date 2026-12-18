// Lists class names that a stylesheet styles but nothing on the site uses:
// not the components, the HTML shells, the post bodies, nor any script. A
// rule for such a class can never apply, so it should be deleted (or the
// class was renamed in the markup and the stylesheet missed it).
//
//   npm run lint:unused-css
//
// A class built at runtime from a template string, like `status-${status}`,
// counts every class starting with `status-` as used. Exits 1 when it finds
// any unused class, so `npm run build` fails on dead CSS.
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join, relative } from "node:path";

const root = new URL("..", import.meta.url).pathname;

const walk = (dir, keep) =>
  readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    if (name === "node_modules" || name === "dist" || name.startsWith("."))
      return [];
    return statSync(path).isDirectory()
      ? walk(path, keep)
      : keep(name)
        ? [path]
        : [];
  });

const stylesheets = walk(join(root, "src"), (n) => n.endsWith(".css"));
const sources = [
  ...walk(join(root, "src"), (n) => /\.(tsx?|html)$/.test(n)),
  ...walk(root, (n) => n === "index.html"),
  join(root, "page-head.ts"),
];
const corpus = sources.map((file) => readFileSync(file, "utf8")).join("\n");

// Every class-like token the markup and scripts mention.
const used = new Set(corpus.match(/[A-Za-z_][\w-]*/g));
// Prefixes of classes built from template strings: `name-${...}`.
const prefixes = [...corpus.matchAll(/([A-Za-z_][\w-]*-)\$\{/g)].map(
  (m) => m[1],
);

// Classes that libraries put on their own markup (lucide-react's icons).
const fromLibraries = new Set(["lucide"]);

const isUsed = (name) =>
  used.has(name) ||
  fromLibraries.has(name) ||
  prefixes.some((prefix) => name.startsWith(prefix));

let unused = 0;
for (const file of stylesheets) {
  const css = readFileSync(file, "utf8")
    .replace(/\/\*[\s\S]*?\*\//g, "")
    // Drop declaration values and url()s so only selectors are scanned.
    .replace(/\{[^{}]*\}/g, "{}");
  const names = new Set(
    [...css.matchAll(/\.(-?[A-Za-z_][\w-]*)/g)]
      .map((m) => m[1])
      // A number like `.5` or a file extension in an @import is not a class.
      .filter((name) => !/^\d/.test(name)),
  );
  // Tailwind's theme file maps utilities; its classes are generated.
  if (file.endsWith("shadcn.css")) continue;
  for (const name of [...names].sort()) {
    if (isUsed(name)) continue;
    console.log(`${relative(root, file)}: .${name} is not used anywhere`);
    unused++;
  }
}

if (unused) {
  console.log(`\n${unused} unused class${unused === 1 ? "" : "es"}.`);
  process.exit(1);
}
console.log("No unused classes.");
