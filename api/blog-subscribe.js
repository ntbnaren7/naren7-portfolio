import posts from "../src/data/blog-posts.json" with { type: "json" };
import {
  database,
  json,
  normalizeEmail,
  sendEmail,
  welcomeEmail,
} from "./_lib/subscriptions.js";

// Single opt-in: tapping Notify me subscribes the address straight away and
// sends one welcome email, which carries a one-click unsubscribe link. These
// caps stop the form being used to flood an inbox or burn the sending quota.
const perAddressInterval = "1 day";
const maxWelcomesPerHour = 30;

export default {
  async fetch(request) {
    if (request.method !== "POST") {
      return json({ error: "Method not allowed" }, 405, { Allow: "POST" });
    }
    const url = new URL(request.url);
    if (request.headers.get("origin") !== url.origin) {
      return json({ error: "Invalid request origin" }, 403);
    }

    const body = await request.json().catch(() => null);
    if (!body || typeof body !== "object") {
      return json({ error: "Invalid request" }, 400);
    }
    // Honeypot: real visitors never see this field. Bots get a normal-looking
    // reply and nothing is stored or sent.
    if (typeof body.website === "string" && body.website.trim()) {
      return json({ status: "subscribed" });
    }
    const email = normalizeEmail(body.email);
    if (!email) return json({ error: "Invalid email address" }, 400);

    const sql = database();
    if (!sql || !process.env.RESEND_API_KEY) {
      return json({ error: "Subscriptions unavailable" }, 503);
    }

    try {
      const [{ recent }] = await sql`
        select count(*)::int as recent
        from portfolio_private.blog_subscribers
        where confirmation_sent_at > now() - interval '1 hour'
      `;
      if (recent >= maxWelcomesPerHour) {
        return json({ error: "Too many sign-ups right now" }, 429);
      }

      // Subscribe the address. Someone already subscribed is left alone and
      // gets no second welcome, and an address gets at most one welcome a
      // day, so the reply is the same either way and never reveals who is
      // subscribed. confirmation_sent_at records when the last welcome went
      // out; now() is fixed for the statement, so "= now()" means "send one".
      const joined = await sql`
        insert into portfolio_private.blog_subscribers
          (email, status, confirmed_at, confirmation_sent_at)
        values (${email}, 'confirmed', now(), now())
        on conflict (email) do update set
          status = 'confirmed',
          confirmed_at = now(),
          confirm_token_hash = null,
          unsubscribed_at = null,
          confirmation_sent_at = case
            when blog_subscribers.confirmation_sent_at is null
              or blog_subscribers.confirmation_sent_at
                 < now() - ${perAddressInterval}::interval
            then now()
            else blog_subscribers.confirmation_sent_at
          end
        where blog_subscribers.status <> 'confirmed'
        returning unsubscribe_token, confirmation_sent_at = now() as welcome
      `;

      if (joined[0]?.welcome) {
        const unsubscribeUrl = `${url.origin}/api/blog-unsubscribe?token=${joined[0].unsubscribe_token}`;
        const message = welcomeEmail({
          unsubscribeUrl,
          siteUrl: url.origin,
          latest: posts[0],
        });
        // The subscription stands even if the welcome can't be sent.
        await sendEmail({
          to: email,
          ...message,
          headers: {
            "List-Unsubscribe": `<${unsubscribeUrl}>`,
            "List-Unsubscribe-Post": "List-Unsubscribe=One-Click",
          },
        }).catch((error) =>
          console.error("Blog welcome email failed", error?.message),
        );
      }

      return json({ status: "subscribed" });
    } catch (error) {
      console.error("Blog subscribe failed", error?.code ?? error?.message);
      return json({ error: "Subscription failed" }, 502);
    }
  },
};
