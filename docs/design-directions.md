# Design directions

Ideas from the Apple redesign that were liked but shelved, kept here so they
can come back. The look throughout: today's Apple (minimal, premium) with a
light touch of its retro machines. Retro is a seasoning, not heavy pixel art.

## Bento grid (loved, shelved for phones)

An "at a glance" About me: a big "Hi, I'm Naren." heading, then a 4-column
grid of soft, rounded tiles, each holding one fact and one retro detail.

| Tile | Size | Content | Retro detail |
| --- | --- | --- | --- |
| Portrait | 2×2 | The photo, with a frosted name and city caption | Shown as a one-bit dithered picture in a tiny paint-program window ("naren.pict", close box, pinstriped title bar); hover develops it into the real photo |
| Local time | 1×1 | "In Madurai", the live time, and "5 hr 30 min ahead of you" from the visitor's own clock | A weather-widget sky that follows Madurai's real time (day blue, dusk purple to orange, starry night), drawn as an ordered-dither gradient |
| Book a call | 1×1 | Calendly link | Inverse video: the only dark-on-light (light-on-dark at night) tile |
| Currently building | 2×1 | Scribe and ECHO, one line each | A classic striped "working on it" progress bar per project |
| GitHub | 2×1 | Live contribution count | The year's calendar drawn in one-bit fill patterns |
| Hackathons | 1×1 | Wins, plus top 1% at the Amazon ML Challenge | Trophy icon |
| Resume | 1×1 | Opens the resume preview | Document icon |
| Socials | 4 × short | GitHub, X, LinkedIn, Discord with handles | Brand icons |

Rows were 200px (76px for the socials row) with 12px gaps and 22px radii, on
`#f5f5f7` / `#161617` tiles.

**Why it was shelved:** it needs the width. On a phone the grid either
squashes or stacks into a plain list, and loses the structure that makes it
work. Worth revisiting as a desktop-only "at a glance" section further down
the page, with a separate phone layout.

## "hello" entry animation (built)

Built as `src/components/intro/HelloIntro.tsx` with `src/styles/hello-intro.css`.
It is not handwritten. Each greeting is set in its own script, in Apple's
system faces where the device has them, with platform fallbacks elsewhere:

| Word | Script | Face (Apple, then fallbacks) |
| --- | --- | --- |
| hello | Latin | SF Pro Display, then Helvetica Neue / Segoe UI / system-ui |
| bonjour | Latin | same |
| வணக்கம் | Tamil | Tamil Sangam MN, InaiMathi, then Nirmala UI / Noto Sans Tamil |
| नमस्ते | Devanagari | Kohinoor Devanagari, Devanagari Sangam MN, then Nirmala UI / Noto Sans Devanagari |
| olá | Latin (Portuguese, with its acute accent) | SF Pro Display |

- Each word appears from its first letter: a soft-edged mask slides off to the
  right while the word sharpens from a blur. A mask works for every script,
  where splitting into letters would break Tamil and Devanagari shaping.
- One word flows into the next: the new word writes in while the last one
  dissolves (blurs and fades) in the same spot, so nothing blinks out first.
- Slow to fast: hello writes in over 1.4s and rests 0.52s, then each word is
  quicker (0.95s, 0.76s, 0.62s, 0.54s). About 6.5s in all.
- Set smaller than a headline (up to 84px), centred on the screen.
- Plays once per tab session on the home page (`sessionStorage`), skipped by any
  key, click, tap or scroll, and never shown with reduced motion. `?intro`
  replays it, and so does the rainbow "hello" sticker on the profile banner.
