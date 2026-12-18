// Shared pieces of the blog subscription functions. Files under api/_lib are
// not deployed as functions of their own.
import { createHash, randomBytes } from "node:crypto";
import postgres from "postgres";

export const siteName = "naren7";
export const sender = "Naren <blog@naren7.me>";
// Confirmation links from the old double opt-in flow stay valid this long.
export const confirmWindowDays = 7;

let sql;

/** Postgres client, or null when the database isn't configured. */
export function database() {
  const url = process.env.BLOG_LIKES_DATABASE_URL;
  if (!url) return null;
  sql ??= postgres(url, {
    prepare: false,
    ssl: "require",
    max: 2,
    connect_timeout: 5,
    idle_timeout: 20,
  });
  return sql;
}

export const newToken = () => randomBytes(32).toString("base64url");
export const hashToken = (token) =>
  createHash("sha256").update(token).digest("hex");

const uuidPattern = /^[\da-f]{8}(?:-[\da-f]{4}){3}-[\da-f]{12}$/i;
export const isUuid = (value) =>
  typeof value === "string" && uuidPattern.test(value);

const emailPattern =
  /^[^\s@<>()[\],;:"]+@[^\s@<>()[\],;:"]+\.[^\s@<>()[\],;:"]+$/;
export function normalizeEmail(value) {
  if (typeof value !== "string") return null;
  const email = value.trim().toLowerCase();
  return email.length <= 254 && emailPattern.test(email) ? email : null;
}

export function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

export function json(data, status = 200, headers = {}) {
  return Response.json(data, {
    status,
    headers: { "Cache-Control": "private, no-store", ...headers },
  });
}

/** Sends one email through Resend's REST API. Throws on failure. */
export async function sendEmail({
  to,
  subject,
  html,
  text,
  headers,
  idempotencyKey,
}) {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) throw new Error("RESEND_API_KEY is not set");
  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
      ...(idempotencyKey ? { "Idempotency-Key": idempotencyKey } : {}),
    },
    body: JSON.stringify({
      from: sender,
      to: [to],
      subject,
      html,
      text,
      headers,
    }),
    signal: AbortSignal.timeout(10_000),
  });
  if (!response.ok) {
    const detail = await response.text().catch(() => "");
    throw new Error(
      `Resend responded ${response.status}: ${detail.slice(0, 200)}`,
    );
  }
  return response.json();
}

// ---------------------------------------------------------------------------
// Emails, drawn like the Get notified window and the link-preview cards: a
// black card with a hairline edge, the silver mercury banner across the top,
// the naren7 byline, a bold title, quiet grey text and the blue key. Table
// layout and inline styles, since email clients ignore most CSS; images are
// absolute URLs on the live site. Gmail and most clients don't load web fonts,
// so text uses system fonts only. The welcome title, which never changes, is
// an image so it can keep the site's Instrument Serif.

const font =
  "-apple-system,BlinkMacSystemFont,'SF Pro Text','Helvetica Neue',Helvetica,Arial,sans-serif";
const display =
  "-apple-system,BlinkMacSystemFont,'SF Pro Display','Helvetica Neue',Helvetica,Arial,sans-serif";
const color = {
  page: "#000000",
  card: "#0a0a0b",
  hairline: "#262628",
  ink: "#fafafa",
  body: "#d4d4d8",
  grey: "#a1a1aa",
  quiet: "#71717a",
  blue: "#2b7ce2",
};
// Gmail on phones in dark mode inverts every colour, which would turn this
// black card white and hide the white title image. Two fixes, after Rémi
// Parmentier: a background painted as a one-colour gradient is never inverted
// (keep), and text wrapped in a screen + difference blend pair comes back to
// its own colour after Gmail inverts it (blend). The blend rules only match
// inside Gmail (`u + .body`), and images stay outside blend wrappers, which
// would invert them.
const keep = (c) => `background-color:${c};background-image:linear-gradient(${c},${c});`;
const blend = (inner) =>
  `<div class="gs"><div class="gd">${inner}</div></div>`;
const blendInline = (inner) =>
  `<span class="gs" style="display:inline-block;"><span class="gd" style="display:inline-block;">${inner}</span></span>`;

const links = {
  x: "https://x.com/ntbnaren7",
  github: "https://github.com/ntbnaren7",
};

// With a cover (new blog emails) the cover is the header and a byline row
// with the small framed avatar follows. Without one (the welcome email) the
// header is the mercury banner with the framed avatar over its bottom edge,
// as on the home hero, and the name beside the avatar under the banner. The
// whole header (banner, avatar and name) is one image: clients like Gmail drop
// negative margins, and slicing it left a visible seam.
function emailLayout({
  siteUrl,
  preheader,
  cover,
  content,
  footer,
}) {
  const site = escapeHtml(siteUrl);
  const header = cover
    ? `<a href="${escapeHtml(cover.href)}" style="text-decoration:none;"><img src="${escapeHtml(cover.src)}" width="560" alt="${escapeHtml(cover.alt)}" style="display:block;width:100%;max-width:560px;height:auto;border:0;border-radius:17px 17px 0 0;background:#000;"></a>`
    : `<a href="${site}" style="text-decoration:none;"><img src="${site}/images/email/header-v4.jpg" width="560" alt="Naren" style="display:block;width:100%;max-width:560px;height:auto;border:0;border-radius:17px 17px 0 0;background:${color.card};"></a>`;
  const name = `<td style="vertical-align:middle;font-family:${display};font-size:22px;font-weight:700;letter-spacing:-0.02em;line-height:1.1;color:${color.ink};">${blend("Naren")}</td>
<td style="padding-left:6px;vertical-align:middle;"><img src="${site}/images/email/verified.png" width="20" height="20" alt="Verified" style="display:block;width:20px;height:20px;border:0;"></td>`;
  const byline = cover
    ? `<tr><td class="px" style="padding:24px 36px 0;">
<table role="presentation" cellpadding="0" cellspacing="0"><tr>
<td style="padding-right:12px;vertical-align:middle;"><img src="${site}/images/email/avatar-framed.png" width="44" height="44" alt="" style="display:block;width:44px;height:44px;border:0;"></td>
${name}
</tr></table>
</td></tr>`
    : "";
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="dark">
<meta name="supported-color-schemes" content="dark">
<title>${escapeHtml(siteName)}</title>
<style>
a{color:inherit}
u + .body .gs{background:#000;mix-blend-mode:screen}
u + .body .gd{background:#000;mix-blend-mode:difference}
@media (max-width:600px){.px{padding-left:24px!important;padding-right:24px!important}.title{font-size:26px!important}}
</style>
</head>
<body class="body" style="margin:0;padding:0;${keep(color.page)}">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;color:${color.page};">${escapeHtml(preheader)}&#8199;&#65279;&#847;&#8199;&#65279;&#847;&#8199;&#65279;&#847;&#8199;&#65279;&#847;&#8199;&#65279;&#847;</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" bgcolor="${color.page}" style="${keep(color.page)}">
<tr><td align="center" style="padding:32px 12px 24px;${keep(color.page)}">

<table role="presentation" width="100%" cellpadding="0" cellspacing="0" bgcolor="${color.hairline}" style="max-width:560px;${keep(color.hairline)}border-radius:18px;border-collapse:separate;"><tr><td style="padding:1px;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" bgcolor="${color.card}" style="${keep(color.card)}border-radius:17px;border-collapse:separate;">
<tr><td style="padding:0;">
${header}
</td></tr>
${byline}
<tr><td class="px" style="padding:26px 36px 36px;font-family:${font};font-size:15px;line-height:1.6;color:${color.grey};">
${content}
</td></tr>
</table>
</td></tr></table>

<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;">
<tr><td style="padding:22px 24px 0;font-family:${font};font-size:12px;line-height:1.7;color:${color.quiet};text-align:center;">
${blend(`<a href="${site}" style="color:${color.grey};text-decoration:none;">naren7.me</a>
&nbsp;&middot;&nbsp;
<a href="${links.x}" style="color:${color.grey};text-decoration:none;">X</a>
&nbsp;&middot;&nbsp;
<a href="${links.github}" style="color:${color.grey};text-decoration:none;">GitHub</a>
<br>${footer}`)}
</td></tr>
</table>

</td></tr>
</table>
</body>
</html>`;
}

function emailTitle(inner) {
  return `<h1 class="title" style="margin:0 0 12px;font-family:${display};font-size:30px;line-height:1.15;font-weight:700;letter-spacing:-0.025em;color:#ffffff;">${inner}</h1>`;
}

// The blue key from the site, as a bulletproof button.
function emailButton(href, label) {
  return `<table role="presentation" cellpadding="0" cellspacing="0" style="margin:26px 0 0;"><tr>
<td bgcolor="${color.blue}" style="border-radius:10px;background:${color.blue};background-image:linear-gradient(180deg,#55a0f2 0%,#2b7ce2 100%);">
<a href="${escapeHtml(href)}" style="display:inline-block;padding:12px 20px;font-family:${font};font-size:15px;font-weight:600;line-height:1;color:#ffffff;text-decoration:none;border-radius:10px;">${blendInline(`${escapeHtml(label)} &rarr;`)}</a>
</td></tr></table>`;
}

// The latest blog in a thin rounded cell, like the Get notified window:
// cover, title and date.
function latestCell(post, postUrl, siteUrl) {
  const meta = [post.date, post.readingTime]
    .filter(Boolean)
    .map(escapeHtml)
    .join(" &middot; ");
  const cover = `${siteUrl}/images/blogs/${post.slug}/og.jpg`;
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" bgcolor="${color.hairline}" style="margin:24px 0 0;${keep(color.hairline)}border-radius:14px;border-collapse:separate;"><tr><td style="padding:1px;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" bgcolor="#141416" style="${keep("#141416")}border-radius:13px;border-collapse:separate;"><tr>
<td width="96" style="padding:10px 0 10px 10px;vertical-align:middle;"><a href="${escapeHtml(postUrl)}"><img src="${escapeHtml(cover)}" width="96" height="54" alt="" style="display:block;width:96px;height:54px;border:0;border-radius:8px;object-fit:cover;background:#000;"></a></td>
<td style="padding:10px 14px;vertical-align:middle;font-family:${font};">${blend(`
<div style="font-size:11px;font-weight:600;letter-spacing:0.06em;text-transform:uppercase;color:${color.quiet};">Latest</div>
<a href="${escapeHtml(postUrl)}" style="display:block;margin:3px 0 0;font-size:14px;font-weight:600;line-height:1.35;color:${color.ink};text-decoration:none;">${escapeHtml(post.title)}</a>
<div style="margin:3px 0 0;font-size:12px;color:${color.grey};">${meta}</div>`)}
</td>
<td width="28" style="padding-right:14px;vertical-align:middle;font-size:15px;color:${color.grey};text-align:right;"><a href="${escapeHtml(postUrl)}" style="color:${color.grey};text-decoration:none;">${blend("&#8599;")}</a></td>
</tr></table>
</td></tr></table>`;
}

const unsubscribeFooter = (unsubscribeUrl) =>
  `You're getting this because you subscribed on naren7.me.<br>One email per new blog, nothing else. <a href="${escapeHtml(unsubscribeUrl)}" style="color:${color.grey};">Unsubscribe</a>`;

/** Sent right after someone subscribes in the Get notified window. */
export function welcomeEmail({ unsubscribeUrl, siteUrl, latest }) {
  const subject = "You're in.";
  const latestUrl = latest ? new URL(latest.url, siteUrl).href : null;
  const html = emailLayout({
    siteUrl,
    preheader: "Next time I publish a new blog, it lands right here.",
    content: `<h1 style="margin:0 0 14px;line-height:0;"><img src="${escapeHtml(siteUrl)}/images/email/title-youre-in.png" width="141" height="52" alt="You're in." style="display:block;width:141px;height:52px;border:0;font-family:${display};font-size:30px;font-weight:700;line-height:52px;color:#ffffff;"></h1>
${blend(`<p style="margin:0;">Thanks for subscribing. Next time I publish a new blog, it lands right here with a link to it. One email per blog, no newsletter, nothing else.</p>`)}
${latest ? `${latestCell(latest, latestUrl, siteUrl)}\n${emailButton(latestUrl, "Read the latest blog")}` : emailButton(siteUrl, "Visit naren7.me")}`,
    footer: unsubscribeFooter(unsubscribeUrl),
  });
  const text = `You're in.

Thanks for subscribing. Next time I publish a new blog, it lands right here with a link to it. One email per blog, no newsletter, nothing else.
${latest ? `\nLatest: ${latest.title}\n${latestUrl}\n` : ""}
--
naren7.me
Unsubscribe: ${unsubscribeUrl}`;
  return { subject, html, text };
}

export function newPostEmail({
  post,
  postUrl,
  unsubscribeUrl,
  siteUrl,
  imageUrl,
}) {
  const subject = `New blog: ${post.title}`;
  const meta = [post.date, post.readingTime]
    .filter(Boolean)
    .map(escapeHtml)
    .join(" &middot; ");
  const html = emailLayout({
    siteUrl,
    preheader: post.description,
    cover: imageUrl
      ? { src: imageUrl, href: postUrl, alt: post.title }
      : null,
    content: `${blend(`<p style="margin:0 0 10px;font-family:${font};font-size:13px;font-weight:500;color:${color.grey};">New blog &middot; ${meta}</p>
${emailTitle(`<a href="${escapeHtml(postUrl)}" style="color:#ffffff;text-decoration:none;">${escapeHtml(post.title)}</a>`)}
<p style="margin:0;font-size:16px;color:${color.body};">${escapeHtml(post.description)}</p>`)}
${emailButton(postUrl, "Read the blog")}`,
    footer: unsubscribeFooter(unsubscribeUrl),
  });
  const text = `New blog: ${post.title}

${post.description}
${[post.date, post.readingTime].filter(Boolean).join(" · ")}

Read it: ${postUrl}

--
You're getting this because you subscribed on naren7.me.
Unsubscribe: ${unsubscribeUrl}`;
  return { subject, html, text };
}

// ---------------------------------------------------------------------------
// Small server-rendered pages for the confirm and unsubscribe links, drawn as
// the site's spotlight window and following the visitor's saved theme.

export function page({ title, heading, message, form, status = 200 }) {
  const body = `<!doctype html>
<html lang="en" data-theme="dark">
<head>
<meta charset="utf-8">
<script>try{if(localStorage.getItem("portfolio-theme")==="light")document.documentElement.dataset.theme="light"}catch{}</script>
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<title>${escapeHtml(title)} | naren7</title>
<link rel="icon" type="image/svg+xml" href="/favicon.svg?v=circle">
<style>
:root{color-scheme:dark;--bg:#000;--ink:#f5f5f7;--grey:#86868b;--card:#161617;--hairline:rgb(255 255 255/10%);--frame:#f5f5f7}
:root[data-theme="light"]{color-scheme:light;--bg:#f5f5f7;--ink:#1d1d1f;--grey:#6e6e73;--card:#fff;--hairline:rgb(0 0 0/8%);--frame:#fff}
*{box-sizing:border-box}
body{margin:0;min-height:100vh;display:grid;place-items:center;padding:24px 16px;background:var(--bg);color:var(--ink);font-family:-apple-system,BlinkMacSystemFont,"SF Pro Text","Helvetica Neue",sans-serif;letter-spacing:-0.01em;-webkit-font-smoothing:antialiased}
main{width:100%;max-width:440px;padding:8px;border-radius:18px;background:var(--card);box-shadow:inset 0 0 0 1px var(--hairline),0 40px 90px -24px rgb(0 0 0/50%)}
.banner{display:block;width:100%;height:auto;aspect-ratio:5/2;object-fit:cover;border-radius:12px;background:#0d0d0e}
.inner{padding:0 16px 18px}
.who{display:flex;align-items:flex-end;gap:12px;margin-top:-18px}
.who img{width:56px;height:56px}
.who b{display:block;font-family:-apple-system,BlinkMacSystemFont,"SF Pro Display",sans-serif;font-size:16px}
.who span{font-size:13px;color:var(--grey)}
h1{margin:18px 0 6px;font-family:-apple-system,BlinkMacSystemFont,"SF Pro Display",sans-serif;font-size:21px;font-weight:650;letter-spacing:-0.02em}
p{margin:0;font-size:15px;line-height:1.55;color:var(--grey)}
form{margin-top:20px}
button,.link{display:inline-flex;align-items:center;justify-content:center;height:36px;padding:0 16px;border:0;border-radius:10px;background:repeating-linear-gradient(to bottom,rgb(255 255 255/6%) 0 1px,transparent 1px 2px),linear-gradient(180deg,#55a0f2 0%,#2b7ce2 100%);box-shadow:inset 0 1px 0 rgb(255 255 255/32%),inset 0 -1px 0 rgb(0 40 120/25%),0 1px 2px rgb(0 40 120/40%);color:#fff;font:inherit;font-size:14px;font-weight:600;text-decoration:none;cursor:pointer}
button:hover,.link:hover{filter:brightness(1.06)}
.link{margin-top:20px}
button:focus-visible,.link:focus-visible{outline:2px solid rgb(72 132 255/60%);outline-offset:3px}
</style>
</head>
<body>
<main>
<img class="banner" src="/images/email/mercury-banner.jpg" width="1120" height="448" alt="">
<div class="inner">
<div class="who"><img src="/images/email/avatar-framed.png" width="56" height="56" alt=""><div><b>Naren</b><span>@naren7.me</span></div></div>
<h1>${escapeHtml(heading)}</h1>
<p>${escapeHtml(message)}</p>
${form ?? `<a class="link" href="/blogs/">Read the blogs</a>`}
</div>
</main>
</body>
</html>`;
  return new Response(body, {
    status,
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": "private, no-store",
      "Referrer-Policy": "no-referrer",
      "X-Robots-Tag": "noindex",
    },
  });
}

export function buttonForm(label, hiddenFields) {
  const inputs = Object.entries(hiddenFields)
    .map(
      ([name, value]) =>
        `<input type="hidden" name="${escapeHtml(name)}" value="${escapeHtml(value)}">`,
    )
    .join("");
  return `<form method="post">${inputs}<button type="submit">${escapeHtml(label)}</button></form>`;
}
