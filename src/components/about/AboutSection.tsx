import {
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type SyntheticEvent,
} from "react";
import type { IconType } from "react-icons";
import { FaDiscord, FaEnvelope, FaGithub, FaLinkedinIn } from "react-icons/fa";
import { FaXTwitter } from "react-icons/fa6";
import { profile } from "../../data/portfolio";
import { socialOwner, socials, type SocialProfile } from "../../data/socials";
import { useMinuteClock } from "./content";
import { BookCallButton, ResumeButton } from "./ActionButtons";
import { RenameRole } from "./RenameRole";
import { useRootData } from "../../hooks/useRootData";
import {
  playSound,
  setSoundEnabled,
  soundEnabled,
  subscribeSound,
} from "../../lib/sounds";
import "../../styles/about.css";
import "../../styles/social-icons.css";

// Solid brand marks.
const brandIcons: Record<SocialProfile["variant"], IconType> = {
  github: FaGithub,
  twitter: FaXTwitter,
  linkedin: FaLinkedinIn,
  discord: FaDiscord,
};

// The blue seal: a scalloped badge of 24 points, rounded off by its stroke.
const sealPoints = Array.from({ length: 24 }, (_, point) => {
  const angle = (point / 24) * Math.PI * 2 - Math.PI / 2;
  const radius = point % 2 ? 9.1 : 10.6;
  return `${(12 + Math.cos(angle) * radius).toFixed(2)},${(12 + Math.sin(angle) * radius).toFixed(2)}`;
}).join(" ");

function Seal() {
  return (
    <svg
      className="me-seal"
      viewBox="0 0 24 24"
      role="img"
      aria-label="Verified"
    >
      <defs>
        <linearGradient id="me-seal-gel" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#7cb4ff" />
          <stop offset="0.5" stopColor="#3b82f6" />
          <stop offset="0.52" stopColor="#1f6af0" />
          <stop offset="1" stopColor="#3f8cff" />
        </linearGradient>
      </defs>
      <polygon
        points={sealPoints}
        fill="url(#me-seal-gel)"
        stroke="url(#me-seal-gel)"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <path
        d="M7.6 12.3l3 3 5.8-6.2"
        fill="none"
        stroke="#fff"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

// The hello sticker's die-cut outline: a starburst stretched wide, with
// sharp points that alternate long and short.
const starburst =
  "M78 8 87.6 16.9 99.4 12.6 105.5 19.9 121.7 16 120.1 25.6 132.2 26.4 129.7 33.3 145 36.1 133 42 139.6 47.4 129.7 50.7 136.9 59 120.1 58.4 118.2 66 105.5 64.1 101.3 73.9 87.6 67.1 78 73.3 68.4 67.1 54.7 73.9 50.5 64.1 37.8 66 35.9 58.4 19.1 59 26.3 50.7 16.4 47.4 23 42 11 36.1 26.3 33.3 23.8 26.4 35.9 25.6 34.3 16 50.5 19.9 56.6 12.6 68.4 16.9Z";
// The little red star stuck on its corner.
const redStar =
  "M0 -7 1.38 -3.33 4.95 -4.95 3.33 -1.38 7 0 3.33 1.38 4.95 4.95 1.38 3.33 0 7 -1.38 3.33 -4.95 4.95 -3.33 1.38 -7 0 -3.33 -1.38 -4.95 -4.95 -1.38 -3.33Z";

// Pools of colour blended under a blur into one bright spectrum, like the
// holographic stickers of old: [x, y, radius, colour].
// The colours of the retro Apple screens: lime and yellow, orange, hot pink,
// violet and cyan.
const spectrumPools = [
  [20, 56, 34, "#ff375f"],
  [44, 20, 30, "#ff9f0a"],
  [74, 10, 30, "#ffd60a"],
  [104, 18, 32, "#b6e83c"],
  [140, 40, 32, "#22d3ff"],
  [112, 74, 34, "#d63bf0"],
  [62, 78, 32, "#ff375f"],
  [24, 80, 26, "#d63bf0"],
] as const;

/**
 * A die-cut vinyl sticker in the spirit of the old Apple ones: a stretched
 * starburst under a white cut edge, filled with a bright, glossy spectrum
 * with a fine grain, "hello" in an italic serif, and a tiny red star.
 */
function HelloSticker() {
  return (
    <svg className="me-sticker-art" viewBox="4 0 150 82" aria-hidden="true">
      <defs>
        <clipPath id="me-sticker-cut">
          <path d={starburst} />
        </clipPath>
        <filter
          id="me-sticker-blend"
          x="-20%"
          y="-20%"
          width="140%"
          height="140%"
        >
          <feGaussianBlur stdDeviation="7" />
        </filter>
        <filter id="me-sticker-grain">
          <feTurbulence
            type="fractalNoise"
            baseFrequency="1.1"
            numOctaves="2"
            stitchTiles="stitch"
          />
          <feColorMatrix
            type="matrix"
            values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0.9 0 0 0 -0.32"
          />
        </filter>
        {spectrumPools.map(([, , , colour], index) => (
          <radialGradient key={index} id={`me-pool-${index}`}>
            <stop offset="0" stopColor={colour} />
            <stop offset=".5" stopColor={colour} stopOpacity=".9" />
            <stop offset="1" stopColor={colour} stopOpacity="0" />
          </radialGradient>
        ))}
        <linearGradient id="me-sticker-spectrum" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ff375f" />
          <stop offset=".25" stopColor="#ff9f0a" />
          <stop offset=".45" stopColor="#ffd60a" />
          <stop offset=".6" stopColor="#b6e83c" />
          <stop offset=".82" stopColor="#22d3ff" />
          <stop offset="1" stopColor="#d63bf0" />
        </linearGradient>
        <radialGradient id="me-sticker-shine" cx=".5" cy=".5" r=".5">
          <stop offset="0" stopColor="#fff" stopOpacity=".7" />
          <stop offset=".4" stopColor="#fff" stopOpacity=".28" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="me-sticker-gloss" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity=".38" />
          <stop offset=".55" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
      </defs>
      <path
        d={starburst}
        fill="#fff"
        stroke="#fff"
        strokeWidth="5"
        strokeLinejoin="miter"
        strokeMiterlimit="10"
      />
      <g clipPath="url(#me-sticker-cut)">
        <rect
          x="0"
          y="0"
          width="160"
          height="90"
          fill="url(#me-sticker-spectrum)"
        />
        <g filter="url(#me-sticker-blend)">
          {spectrumPools.map(([x, y, r], index) => (
            <circle
              key={index}
              cx={x}
              cy={y}
              r={r}
              fill={`url(#me-pool-${index})`}
            />
          ))}
        </g>
        <ellipse
          cx="76"
          cy="40"
          rx="36"
          ry="17"
          fill="url(#me-sticker-shine)"
        />
        <ellipse
          cx="72"
          cy="12"
          rx="70"
          ry="22"
          fill="url(#me-sticker-gloss)"
        />
        <rect
          className="me-sticker-grain"
          x="0"
          y="0"
          width="160"
          height="90"
          filter="url(#me-sticker-grain)"
        />
      </g>
      <text
        x="78"
        y="49"
        textAnchor="middle"
        className="me-sticker-word"
        transform="rotate(-6 78 42)"
      >
        hello
      </text>
      <path
        d={redStar}
        transform="translate(126 12) rotate(12)"
        fill="#ff2d3b"
        stroke="#fff"
        strokeWidth="2"
        strokeLinejoin="miter"
        paintOrder="stroke"
      />
    </svg>
  );
}

function ZapIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M13.5 2.5 4.5 13.8h6.3l-1.1 7.7 9-11.3h-6.3z" />
    </svg>
  );
}

function SpeakerIcon({ on }: { on: boolean }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M11 5 6.5 9H3v6h3.5L11 19z" />
      {on ? (
        <>
          <path d="M15 9.2a4 4 0 0 1 0 5.6" />
          <path d="M18 6.4a8 8 0 0 1 0 11.2" />
        </>
      ) : (
        <path d="m15.5 9.5 5 5m0-5-5 5" />
      )}
    </svg>
  );
}

function Poster({ lines }: { lines: string[] }) {
  return (
    <p className="me-card-text">
      {lines.map((line) => (
        <span key={line}>{line}</span>
      ))}
    </p>
  );
}

// A missing image shows nothing rather than the browser's broken-image icon.
// What the little poster says; each time the lightning boots it, it
// shows the next set. Lines stay short enough to fit a 112px poster.
const screenLines = [
  ["i turn", "“what if”", "into “live.”"],
  ["i build the", "thing that", "wasn’t there."],
  ["born in", "Madurai.", "built for", "the world."],
  ["a kid with", "a laptop and", "no plan b."],
  ["ideas find", "me. i give", "them a home."],
];

const banners = ["chrome-city", "mercury", "silver-taillight", "i-will-win"];

const hideBroken = (event: SyntheticEvent<HTMLImageElement>) => {
  event.currentTarget.hidden = true;
};

/**
 * About me, laid out like a profile page if Apple made the social network:
 * a retro poster banner with a sticker that replays the hello, the profile
 * picture in a polished silver frame over its edge, a role that renames
 * itself like a Finder file, a short bio, then the ways to reach him:
 * socials and email as round glass, Book a call, and Resume in blue.
 */
export function AboutSection({
  onOpenResume,
  onSayHello,
}: {
  onOpenResume: () => void;
  onSayHello: () => void;
}) {
  const now = useMinuteClock();
  // Every visit draws one of the banners at random; the design lab can pin one.
  const [drawn] = useState(
    () => banners[Math.floor(Math.random() * banners.length)],
  );
  const pinned = useRootData("banner");
  const banner = pinned && pinned !== "random" ? pinned : drawn;

  // The lightning button flips the profile picture to a quiet abstract poster and
  // back. The banner is never touched. `zapping` runs the effect, and the
  // picture swaps at 120ms, mid-glitch (all done by 350ms).
  const [crt, setCrt] = useState(false);
  const [phrase, setPhrase] = useState(-1);
  const [zapping, setZapping] = useState(false);
  const timers = useRef<number[]>([]);
  const sound = useSyncExternalStore(subscribeSound, soundEnabled);
  useEffect(() => () => timers.current.forEach(window.clearTimeout), []);
  const zap = () => {
    if (zapping) return;
    setZapping(true);
    playSound(crt ? "unzap" : "zap");
    timers.current.push(
      window.setTimeout(() => {
        setCrt((on) => !on);
        if (!crt) setPhrase((n) => (n + 1) % screenLines.length);
      }, 120),
      window.setTimeout(() => setZapping(false), 350),
    );
  };

  return (
    <section className="about me" aria-label="About me">
      <div className="me-top">
        <div className="me-banner" data-art={banner}>
          <img
            key={banner}
            className="me-banner-art"
            src={`/images/about/banners/${banner}.webp`}
            alt=""
            width={1800}
            height={600}
            fetchPriority="high"
            onError={hideBroken}
          />
        </div>
        <button
          type="button"
          className="me-sticker"
          onClick={() => {
            playSound("pop");
            onSayHello();
          }}
          aria-label="Say hello again"
          title="Say hello again"
        >
          <HelloSticker />
        </button>
      </div>

      <div className="me-body">
        <div className="me-controls">
          <button
            type="button"
            className="me-control"
            onClick={zap}
            aria-pressed={crt}
            aria-label="Zap the profile picture"
            title="Zap"
          >
            <ZapIcon />
          </button>
          <button
            type="button"
            className="me-control"
            onClick={() => {
              const next = !sound;
              if (next) setSoundEnabled(true);
              playSound(next ? "on" : "off");
              if (!next) setSoundEnabled(false);
            }}
            aria-pressed={sound}
            aria-label={sound ? "Mute sounds" : "Turn sounds on"}
            title={sound ? "Sound on" : "Sound off"}
          >
            <SpeakerIcon on={sound} />
          </button>
        </div>
        <p className="me-status">
          <span className="me-status-dot" aria-hidden="true" />
          Open to work
        </p>
        <div
          className="me-avatar"
          data-crt={crt || undefined}
          data-zap={zapping || undefined}
        >
          <svg
            className="me-avatar-glint"
            viewBox="0 0 10 10"
            aria-hidden="true"
          >
            <path d="M5 0C5.4 3.4 6.6 4.6 10 5 6.6 5.4 5.4 6.6 5 10 4.6 6.6 3.4 5.4 0 5 3.4 4.6 4.6 3.4 5 0Z" />
          </svg>
          <div className="me-avatar-face">
            <img
              src={profile.avatar}
              alt={`${socialOwner.name}’s profile picture`}
              width={320}
              height={320}
              fetchPriority="high"
              onError={hideBroken}
            />
            <div className="me-avatar-card" aria-hidden="true">
              <Poster lines={screenLines[phrase] ?? []} />
            </div>
            {[0, 1].map((ghost) => (
              <div key={ghost} className="me-avatar-ghost" aria-hidden="true">
                <img src={profile.avatar} alt="" />
                <div className="me-avatar-card">
                  <Poster lines={screenLines[phrase] ?? []} />
                </div>
              </div>
            ))}
            <span className="me-avatar-ring" aria-hidden="true" />
          </div>
        </div>

        <h1 className="me-name">
          {socialOwner.name}
          <Seal />
        </h1>
        <p className="me-handle">@naren7.me</p>
        <p className="me-lede">
          I&rsquo;m{" "}
          <RenameRole
            roles={[
              "a dreamer",
              "an engineer",
              "a builder",
              "a designer",
              "a creator",
              "an inventor",
            ]}
          />
          , just someone who loves creating things.
        </p>
        <p className="me-bio-label">a little about me / bio.</p>
        <p className="me-bio">
          I build AI products end to end, mixing tech, design and business to
          bring ideas to life.
        </p>
        <p className="me-bio">
          I co-founded <span className="me-key">echo</span>, a
          hearing-intelligence startup recognised by T-Hub and WSAudiology, and
          led its five-person founding team. Since then I&rsquo;ve led
          engineering as a tech lead at{" "}
          <span className="me-key">Hyle Global</span>, taking an AI-native
          product from zero to one.
        </p>
        <p className="me-bio">
          I travel a lot to hackathons and meetups, to meet crazy builders and
          build together.
        </p>
        <p className="me-bio">
          {profile.madlyUrl ? (
            <a
              className="me-key me-key-hot"
              href={profile.madlyUrl}
              target="_blank"
              rel="noreferrer"
              title="Join the madly server"
              onClick={() => playSound("click")}
            >
              madly.
            </a>
          ) : (
            <span className="me-key me-key-hot">madly.</span>
          )}{" "}
          is our build space, for people who make things. Come build with us.
        </p>

        <div className="me-actions">
          <div className="me-socials">
            {socials.map((social) => {
              const BrandIcon = brandIcons[social.variant];
              // The username, shown in the Dock design's tag and as the
              // hover title: "@name", or "in/name" as LinkedIn writes it.
              const handle =
                social.handle.startsWith("@") || social.handle.includes("/")
                  ? social.handle
                  : `@${social.handle}`;
              return (
                <a
                  key={social.name}
                  href={social.url}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={social.name}
                  title={handle}
                  data-handle={handle}
                  data-brand={social.variant}
                >
                  <BrandIcon className="icon" size={19} aria-hidden="true" />
                </a>
              );
            })}
            <a
              href={profile.contactUrl}
              aria-label="Email"
              title={profile.contactUrl.replace("mailto:", "")}
              data-handle={profile.contactUrl.replace("mailto:", "")}
              data-brand="mail"
            >
              <FaEnvelope className="icon" size={17} aria-hidden="true" />
            </a>
          </div>
          <BookCallButton now={now} />
          <ResumeButton onOpen={onOpenResume} />
        </div>
      </div>
    </section>
  );
}
