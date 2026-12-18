import { randomUUID } from "node:crypto";
import postgres from "postgres";
import posts from "../src/data/blog-posts.json" with { type: "json" };

// How many people have read each post. GET returns the counts; POST
// {"slug"} records this visitor as a reader of that post (once, however often
// they come back) and returns the counts. Shares the visitor cookie with
// blog-likes.js.
const slugs = posts.map(({ slug }) => slug);
// Readers from before this counter existed: unique visitors per post in
// Vercel Web Analytics over the 30 days to 2026-12-18 (the most a Hobby plan
// keeps). Each post's count is this plus the visitors recorded since.
const baseline = {
  "you-have-no-idea-how-cracked-people-are": 566,
  "why-gemini-never-feels-as-good-as-claude-to-me": 24,
  "is-entrepreneurship-gen-z-main-character-moment": 12,
};
const cookieName = "portfolio_blog_visitor";
const uuid = /^[\da-f]{8}(?:-[\da-f]{4}){3}-[\da-f]{12}$/i;
let sql;

function json(data, status = 200, headers = {}) {
  return Response.json(data, {
    status,
    headers: { "Cache-Control": "private, no-store", ...headers },
  });
}

function visitorFrom(request) {
  const cookie = request.headers.get("cookie")?.split(/;\s*/);
  const value = cookie?.find((part) => part.startsWith(cookieName + "="));
  const visitor = value?.slice(cookieName.length + 1);
  return visitor && uuid.test(visitor) ? visitor : null;
}

async function readCounts() {
  const rows = await sql`
    select post_slug, count(*)::int as count
    from portfolio_private.blog_reads
    where post_slug in ${sql(slugs)}
    group by post_slug
  `;
  const result = Object.fromEntries(
    slugs.map((slug) => [slug, baseline[slug] ?? 0]),
  );
  for (const { post_slug, count } of rows) result[post_slug] += count;
  return result;
}

export default {
  async fetch(request) {
    if (request.method !== "GET" && request.method !== "POST") {
      return json({ error: "Method not allowed" }, 405, { Allow: "GET, POST" });
    }

    const url = new URL(request.url);
    const existingVisitor = visitorFrom(request);
    const visitor = existingVisitor ?? randomUUID();

    let slug;
    if (request.method === "POST") {
      if (request.headers.get("origin") !== url.origin) {
        return json({ error: "Invalid request origin" }, 403);
      }
      slug = (await request.json().catch(() => null))?.slug;
      if (!slugs.includes(slug)) {
        return json({ error: "Invalid read request" }, 400);
      }
    }

    const databaseUrl = process.env.BLOG_LIKES_DATABASE_URL;
    if (!databaseUrl) return json({ error: "Blog reads unavailable" }, 503);

    try {
      sql ??= postgres(databaseUrl, {
        prepare: false,
        ssl: "require",
        max: 2,
        connect_timeout: 5,
        idle_timeout: 20,
      });
      if (slug) {
        await sql`
          insert into portfolio_private.blog_reads (post_slug, visitor_id)
          values (${slug}, ${visitor})
          on conflict (post_slug, visitor_id) do nothing
        `;
      }

      const counts = await readCounts();
      const secure = url.protocol === "https:" ? "; Secure" : "";
      const headers = existingVisitor
        ? {}
        : {
            "Set-Cookie": `${cookieName}=${visitor}; Path=/; Max-Age=31536000; HttpOnly; SameSite=Strict${secure}`,
          };
      return json(counts, 200, headers);
    } catch (error) {
      console.error(
        "Blog reads database request failed",
        error?.code ?? error?.name,
      );
      return json({ error: "Blog reads unavailable" }, 503);
    }
  },
};
