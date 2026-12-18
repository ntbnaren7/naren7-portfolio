// Serves a local page that previews the subscription emails, rendered from
// the templates in api/_lib/subscriptions.js on every reload, with images
// from public/. Nothing is sent.
//
//   npm run email-preview    then open http://127.0.0.1:5199
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { extname, join, normalize } from "node:path";
import { pathToFileURL } from "node:url";

const port = Number(process.env.PORT ?? 5199);
const origin = `http://127.0.0.1:${port}`;
const root = process.cwd();
const types = {
  ".jpg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
  ".svg": "image/svg+xml",
  ".woff2": "font/woff2",
};

// A fresh import each time, so template edits show up on reload.
async function templates() {
  const url = pathToFileURL(join(root, "api/_lib/subscriptions.js"));
  return import(`${url.href}?t=${Date.now()}`);
}

async function emails() {
  const lib = await templates();
  const posts = JSON.parse(
    await readFile(join(root, "src/data/blog-posts.json"), "utf8"),
  );
  const post = posts[0];
  const welcome = lib.welcomeEmail({
    unsubscribeUrl: `${origin}/#unsubscribe-link`,
    siteUrl: origin,
    latest: post,
  });
  const newBlog = lib.newPostEmail({
    post,
    postUrl: `https://naren7.me${post.url}`,
    unsubscribeUrl: `${origin}/#unsubscribe-link`,
    siteUrl: origin,
    imageUrl: `${origin}/images/blogs/${post.slug}/og.jpg`,
  });
  return { sender: lib.sender, welcome, newBlog };
}

const escape = (value) =>
  String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");

function indexPage({ sender, welcome, newBlog }) {
  const card = (label, mail, src) => `<article class="mail">
  <div class="head">
    <div class="kind">${label}</div>
    <div class="subj">${escape(mail.subject)}</div>
    <div class="from">From ${escape(sender)}</div>
  </div>
  <div class="frame"><iframe src="${src}" title="${escape(mail.subject)}"></iframe></div>
</article>`;
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Blog email previews</title>
<style>
:root{color-scheme:dark;--bg:#0b0b0c;--panel:#161617;--ink:#f5f5f7;--grey:#8e8e93;--line:rgb(255 255 255/10%);--blue:#2b7ce2}
*{box-sizing:border-box;min-width:0}
body{margin:0;background:var(--bg);color:var(--ink);font:16px/1.5 -apple-system,BlinkMacSystemFont,"SF Pro Text","Helvetica Neue",Arial,sans-serif;letter-spacing:-0.01em}
header{max-width:1240px;margin:0 auto;padding:32px 16px 8px;display:flex;flex-wrap:wrap;gap:16px;align-items:end;justify-content:space-between}
h1{margin:0;font-size:clamp(30px,5vw,44px);line-height:1.05;letter-spacing:-0.03em}
header p{margin:6px 0 0;color:var(--grey);font-size:15px}
.seg{display:flex;padding:3px;border-radius:10px;background:var(--panel);box-shadow:inset 0 0 0 1px var(--line)}
.seg button{min-height:40px;padding:0 16px;border:0;border-radius:8px;background:none;color:var(--grey);font:inherit;font-size:14px;font-weight:600;cursor:pointer}
.seg button[aria-pressed=true]{background:var(--blue);color:#fff}
main{max-width:1240px;margin:0 auto;padding:16px;display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,520px),1fr));gap:20px;align-items:start}
.mail{border-radius:16px;background:var(--panel);box-shadow:inset 0 0 0 1px var(--line);overflow:hidden}
.head{padding:14px 18px;border-bottom:1px solid var(--line)}
.kind{font-size:13px;font-weight:600;color:var(--blue)}
.subj{margin:2px 0 4px;font-size:18px;font-weight:650;line-height:1.3}
.from{font-size:13px;color:var(--grey)}
.frame{display:flex;justify-content:center;background:#000}
iframe{display:block;width:100%;max-width:640px;height:1100px;border:0;background:#000;transition:max-width .25s ease}
body.phone iframe{max-width:390px}
body.phone .frame{padding:16px 0}
</style>
</head>
<body>
<header>
  <div>
    <h1>Blog email previews</h1>
    <p>Rendered from api/_lib/subscriptions.js. Reload after editing a template.</p>
  </div>
  <div class="seg" role="group" aria-label="Preview width">
    <button type="button" id="w-desk" aria-pressed="true">Desktop</button>
    <button type="button" id="w-phone" aria-pressed="false">Phone</button>
  </div>
</header>
<main>
${card("Sent right after someone subscribes", welcome, "/welcome")}
${card("Sent when a new blog goes up", newBlog, "/new-blog")}
</main>
<script>
{
  const d = document.getElementById("w-desk"), p = document.getElementById("w-phone");
  const set = (phone) => {
    document.body.classList.toggle("phone", phone);
    d.setAttribute("aria-pressed", String(!phone));
    p.setAttribute("aria-pressed", String(phone));
  };
  d.addEventListener("click", () => set(false));
  p.addEventListener("click", () => set(true));
}
</script>
</body>
</html>`;
}

createServer(async (request, response) => {
  const path = new URL(request.url, origin).pathname;
  try {
    if (path === "/" || path === "/welcome" || path === "/new-blog") {
      const mail = await emails();
      const html =
        path === "/welcome"
          ? mail.welcome.html
          : path === "/new-blog"
            ? mail.newBlog.html
            : indexPage(mail);
      response.writeHead(200, {
        "Content-Type": "text/html; charset=utf-8",
        "Cache-Control": "no-store",
      });
      return response.end(html);
    }
    // Images and fonts straight from public/.
    const file = normalize(join(root, "public", path));
    if (!file.startsWith(join(root, "public"))) throw new Error("outside");
    const body = await readFile(file);
    response.writeHead(200, {
      "Content-Type": types[extname(file)] ?? "application/octet-stream",
    });
    response.end(body);
  } catch {
    response.writeHead(404).end("Not found");
  }
}).listen(port, "127.0.0.1", () => {
  console.log(`Email previews at ${origin}`);
});
