# naren7.me

hey, this is my little corner of the internet. it lives at [naren7.me](https://naren7.me).

it's a portfolio and a blog, all chrome and silver. leave your email and you'll get one whenever i post something new. that's pretty much it.

## what's in here

it's plain react + typescript on vite, styled mostly with hand-written css. it's not a framework app. every page is just its own little html entry, which keeps things fast and simple.

some fun bits:

- a light / dark theme that crossfades smoothly
- a ⌘K menu if you're a keyboard person
- a completely different layout on phones, not just a squished desktop one
- blog likes and a "read by" counter, backed by tiny supabase tables
- blog email subscriptions through resend, with a welcome email and a one-click unsubscribe
- a live github contributions calendar

## running it

```sh
npm install
npm run dev
```

that gets you the site at `127.0.0.1:5173`. the `/api` stuff (likes, reads and subscriptions) only runs under `vercel dev`, and it needs a few env vars:

- `BLOG_LIKES_DATABASE_URL` for supabase
- `RESEND_API_KEY` for email
- `BLOG_NOTIFY_SECRET` for the notify command

without them, the site still works and those bits just politely say they're unavailable.

`npm run build` typechecks and builds everything into `dist/`. there's no test suite, so the build is the check.

## wanna use it?

go for it, it's free. fork it, rip it apart, make it yours. the code's under the [MIT license](./LICENSE), so the only real ask is that you keep the license file around.

one thing though: the personal stuff is mine. my photos, resume and banners aren't even in the repo, so a fresh clone shows up without images. drop your own into `public/images/` (the paths are in `src/data/`), and swap out my blog posts too. `CLAUDE.md` has a pretty thorough map of how everything fits together.

## shoutouts

- huge thanks to **Ashutosh**. the overall design is heavily inspired by his portfolio, and the phone layout is a nod to his [portfolio v1](https://github.com/Ashutoshx7/Portfoliov1). go say hi:
  - website: [ashutoshx7.me](https://www.ashutoshx7.me/)
  - github: [@Ashutoshx7](https://github.com/Ashutoshx7)
  - x: [@Ashutosh_7x7](https://x.com/Ashutosh_7x7)
- the shine on "get notified" is from [VengeanceUI](https://github.com/Ashutoshx7/VengeanceUI), also built by Ashutosh
- fonts are [Geist](https://vercel.com/font) and [Instrument Serif / Sans](https://fonts.google.com/specimen/Instrument+Serif), all open-licensed

that's all. if you build something cool off this, i'd love to see it ✌️
