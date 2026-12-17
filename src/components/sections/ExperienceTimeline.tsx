import { useEffect, useRef, useState, type CSSProperties } from "react";
import { ArrowUpRight, ChevronLeft, ChevronRight, X } from "lucide-react";
import { experiences } from "../../data/portfolio";
import { brandColours } from "../../data/brand-colours";
import { playSound } from "../../lib/sounds";
import { Icon } from "../ui/Icon";
import { SectionHeading } from "../ui/SectionHeading";
import "../../styles/experience-timeline.css";

// Impact first: each role leads with one plain sentence on what it achieved.
// The arrow opens a window with the same sentence and a few precise points.
// `stack` is the languages and tools used in the role, shown with their icons
// in the details window. NOTE: these are placeholders drafted from the work
// described (Python-first, LLM workflows and React UI at DCI, machine learning
// at echo); confirm each against the real projects before this ships.
type Impact = {
  headline: string;
  points: string[];
  stack: { name: string; icon: string }[];
};
const impact: Record<string, Impact> = {
  "hyle-global": {
    headline: "Led engineering for an AI-native product, from zero to one.",
    points: [
      "Owned the technical direction, architecture and core build.",
      "Built the foundations of an AI-native browser experience.",
      "Designed type-safe, event-driven infrastructure for browser interactions.",
      "Built real-time contextual intelligence, tuned for latency and relevance.",
    ],
    stack: [
      { name: "Python", icon: "python" },
      { name: "TypeScript", icon: "typescript" },
      { name: "Node.js", icon: "node" },
      { name: "FastAPI", icon: "fastapi" },
      { name: "LangGraph", icon: "langgraph" },
    ],
  },
  dci: {
    headline:
      "Built an AI marketing system that turns a website into a content strategy, saving an estimated 15 to 20 hours a week.",
    points: [
      "Built DIYA: a website goes in, brand intelligence and strategy come out.",
      "Orchestrated multi-stage LLM workflows, from analysis to finished content.",
      "Kept AI output on-brand by grounding it in the extracted brand.",
      "Cut an estimated 15–20 hours of manual research and planning a week.",
    ],
    stack: [
      { name: "Python", icon: "python" },
      { name: "LangChain", icon: "langchain" },
      { name: "React", icon: "react" },
      { name: "Next.js", icon: "next" },
      { name: "TypeScript", icon: "typescript" },
      { name: "Tailwind CSS", icon: "tailwind" },
      { name: "Gemini", icon: "gemini" },
    ],
  },
  echo: {
    headline:
      "Co-founded a hearing-intelligence startup recognised by [[T-Hub|https://www.t-hub.co/]] and [[WSAudiology|https://www.wsa.com/]].",
    points: [
      "Led a five-member founding team across product, engineering and design.",
      "Built a gamified hearing screen: adaptive tones, audiograms, noise checks.",
      "Prototyped real-time audio processing for personalised hearing assistance.",
      "Surveyed 300+ people; recognised by [[T-Hub|https://www.t-hub.co/]] and [[WSAudiology|https://www.wsa.com/]].",
    ],
    stack: [
      { name: "Python", icon: "python" },
      { name: "PyTorch", icon: "pytorch" },
      { name: "scikit-learn", icon: "scikit-learn" },
      { name: "NumPy", icon: "numpy" },
    ],
  },
};

/**
 * Dates in the short form: a three-letter month and a two-digit year with an
 * apostrophe, "Jun ’26 - Present", in place of "Jun 2026 - Present".
 */
// Shorter wording for phones; desktop keeps the full headline.
const mobileHeadline: Record<string, string> = {
  echo: "Co-founded a hearing-intelligence startup backed by [[T-Hub|https://www.t-hub.co/]] and [[WSAudiology|https://www.wsa.com/]].",
};

function shortDates(range: string) {
  return range.replace(
    /([A-Za-z]{3}) (\d{4})/g,
    (_, month: string, year: string) => `${month} ’${year.slice(2)}`,
  );
}

/**
 * Text with links in it: `[[name|url]]` becomes the name followed by a small
 * raised arrow, and only those words are the link. It opens in a new tab.
 */
function Linked({ text }: { text: string }) {
  return text.split(/(\[\[.+?\|.+?\]\])/g).map((part, index) => {
    const match = part.match(/^\[\[(.+?)\|(.+?)\]\]$/);
    if (!match) return part;
    return (
      <a
        key={index}
        className="xp-link"
        href={match[2]}
        target="_blank"
        rel="noreferrer"
      >
        {match[1]}
        <ArrowUpRight aria-hidden="true" />
      </a>
    );
  });
}

// Soft pools of colour in the retro Apple logo's hues, blended under a blur
// into one holographic sheen (not bands): [x, y, radius, colour].
const arrowPools = [
  [6, 7, 10, "#8fd14f"],
  [21, 5, 9, "#ffd23f"],
  [22, 15, 10, "#ff8f2e"],
  [10, 20, 10, "#f2545b"],
  [20, 24, 9, "#b455d6"],
  [5, 16, 8, "#4aa8ff"],
] as const;

/**
 * The details toggle: a small round badge with a smooth, blended sheen in the
 * hues of the retro Apple logo under a silver rim, scan lines across it, a soft
 * bloom around it, and a dark arrow that turns to point down when the details
 * are open.
 */
export function DetailsArrow() {
  return (
    <button
      type="button"
      className="xp-arrow"
      aria-haspopup="dialog"
      aria-label="View details"
    >
      <svg viewBox="0 0 28 28" aria-hidden="true">
        <defs>
          <linearGradient id="xp-crt" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#9bd85a" />
            <stop offset="0.3" stopColor="#ffcf3a" />
            <stop offset="0.55" stopColor="#ff8d3a" />
            <stop offset="0.78" stopColor="#e8508a" />
            <stop offset="1" stopColor="#7c7bff" />
          </linearGradient>
          <linearGradient id="xp-rim" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#ffffff" />
            <stop offset="0.35" stopColor="#a9a9b4" />
            <stop offset="0.6" stopColor="#f4f4f8" />
            <stop offset="1" stopColor="#8c8c97" />
          </linearGradient>
          <filter id="xp-blend" x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation="3.2" />
          </filter>
          <pattern
            id="xp-scan"
            width="28"
            height="2"
            patternUnits="userSpaceOnUse"
          >
            <rect width="28" height="1" fill="#000" opacity="0.2" />
          </pattern>
          <clipPath id="xp-disc">
            <circle cx="14" cy="14" r="12" />
          </clipPath>
        </defs>
        <circle cx="14" cy="14" r="13.2" fill="url(#xp-rim)" />
        <g clipPath="url(#xp-disc)">
          <rect width="28" height="28" fill="url(#xp-crt)" />
          <g filter="url(#xp-blend)" opacity="0.75">
            {arrowPools.map(([x, y, r, colour]) => (
              <circle key={colour} cx={x} cy={y} r={r} fill={colour} />
            ))}
          </g>
          <rect width="28" height="28" fill="url(#xp-scan)" />
          <ellipse cx="11" cy="5" rx="12" ry="6" fill="#fff" opacity="0.28" />
        </g>
        <g className="xp-arrow-glyph">
          <path
            d="M8.6 14h10.8M15.2 9.6 19.6 14l-4.4 4.4"
            fill="none"
            stroke="#0e0e10"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </g>
      </svg>
    </button>
  );
}

/** Desktop's career timeline: roles down a spine of framed logos, newest first. */
export function ExperienceTimeline() {
  const [active, setActive] = useState<number | null>(null);
  return (
    <section
      id="experience"
      className="portfolio-section experience-section xp-section"
    >
      <SectionHeading>where I&rsquo;ve worked / experience.</SectionHeading>
      <ol className="xp">
        {experiences.map((role, index) => (
          <li
            key={role.id}
            className="xp-item"
            onClick={(event) => {
              // The whole role opens its details, except the links inside it.
              if ((event.target as HTMLElement).closest("a")) return;
              playSound("click");
              setActive(index);
            }}
          >
            <span className="xp-logo">
              <img
                src={role.image}
                alt=""
                width={46}
                height={46}
                loading="lazy"
              />
            </span>
            <div className="xp-body">
              <header className="xp-head">
                <div>
                  <h3>{role.title}</h3>
                  <p>{role.role}</p>
                </div>
                <div className="xp-when">
                  <time>{shortDates(role.date)}</time>
                  <span>{role.location}</span>
                </div>
              </header>
              <div className="xp-lead">
                <p className="xp-headline">
                  {mobileHeadline[role.id] ? (
                    <>
                      <span className="xp-desk">
                        <Linked text={impact[role.id]?.headline ?? ""} />
                      </span>
                      <span className="xp-phone">
                        <Linked text={mobileHeadline[role.id]} />
                      </span>
                    </>
                  ) : (
                    <Linked text={impact[role.id]?.headline ?? ""} />
                  )}
                </p>
                <DetailsArrow />
              </div>
            </div>
          </li>
        ))}
      </ol>
      <RoleWindow
        index={active}
        onChange={setActive}
        onClose={() => setActive(null)}
      />
    </section>
  );
}

/**
 * The details window: a spotlight over the page with one role in it. The
 * company's logo in its bezel, the role and dates, the one-line summary and a
 * few precise points. Left and right arrows (or the buttons) move between
 * roles; Esc or a click outside closes it.
 */
function RoleWindow({
  index,
  onChange,
  onClose,
}: {
  index: number | null;
  onChange: (index: number) => void;
  onClose: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  // Keep showing the last role while the window animates out.
  const lastIndex = useRef(0);
  if (index !== null) lastIndex.current = index;
  useEffect(() => {
    const el = dialog.current;
    if (!el) return;
    if (index !== null && !el.open) el.showModal();
    if (index === null && el.open) el.close();
  }, [index]);

  const total = experiences.length;
  const role = experiences[index ?? lastIndex.current];
  const info = role ? impact[role.id] : undefined;
  const go = (step: number) => {
    if (index === null) return;
    playSound("click");
    onChange((index + step + total) % total);
  };

  return (
    <dialog
      ref={dialog}
      className="xp-dialog"
      aria-label={role ? `${role.title}, ${role.role}` : "Role details"}
      onClose={onClose}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
      onKeyDown={(event) => {
        if (event.key === "ArrowRight") go(1);
        if (event.key === "ArrowLeft") go(-1);
      }}
    >
      {role && info && (
        <div className="xp-win" key={role.id}>
          <button
            type="button"
            className="xp-close"
            aria-label="Close"
            onClick={onClose}
          >
            <X size={18} strokeWidth={2.2} aria-hidden="true" />
          </button>
          <header className="xp-win-head">
            <span className="xp-logo">
              <img src={role.image} alt="" width={58} height={58} />
            </span>
            <div>
              <h3>{role.title}</h3>
              <p>{role.role}</p>
              <p className="xp-win-meta">
                {shortDates(role.date)} · {role.location}
              </p>
            </div>
          </header>
          <p className="xp-win-summary">
            <Linked text={info.headline} />
          </p>
          <ol className="xp-win-points">
            {info.points.map((point, i) => (
              <li key={point}>
                <span>{String(i + 1).padStart(2, "0")}</span>
                <span className="xp-win-text">
                  <Linked text={point} />
                </span>
              </li>
            ))}
          </ol>
          {info.stack.length > 0 && (
            <section className="xp-win-block">
              <h4>Stack</h4>
              <ul className="xp-stack">
                {info.stack.map((tool) => (
                  <li
                    key={tool.name}
                    style={
                      brandColours[tool.icon]
                        ? ({
                            "--brand": brandColours[tool.icon],
                          } as CSSProperties)
                        : undefined
                    }
                  >
                    <Icon name={tool.icon} />
                    <span>{tool.name}</span>
                  </li>
                ))}
              </ul>
            </section>
          )}
          <footer className="xp-win-foot">
            <span>
              {(index ?? lastIndex.current) + 1} of {total}
            </span>
            <div>
              <button
                type="button"
                aria-label="Previous role"
                onClick={() => go(-1)}
              >
                <ChevronLeft size={17} strokeWidth={2.2} aria-hidden="true" />
              </button>
              <button
                type="button"
                aria-label="Next role"
                onClick={() => go(1)}
              >
                <ChevronRight size={17} strokeWidth={2.2} aria-hidden="true" />
              </button>
            </div>
          </footer>
        </div>
      )}
    </dialog>
  );
}
