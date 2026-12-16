import { useState } from "react";
import { experiences } from "../../data/portfolio";
import { SectionHeading } from "../ui/SectionHeading";
import "../../styles/experience-timeline.css";

// Impact first: each role leads with one plain sentence on what it achieved.
// The long list of what was done stays behind "Learn more".
const impact: Record<string, string> = {
  "hyle-global": "Led engineering for an AI-native product, from zero to one.",
  dci: "Built an AI marketing system that turns a website into a content strategy, saving an estimated 15 to 20 hours a week.",
  echo: "Co-founded a hearing-intelligence startup recognised by T-Hub and WSAudiology, and led a five-person team from concept to working prototypes.",
};

/**
 * The toggle, in two designs the design lab switches between (`data-arrow`):
 * a small round badge in the glowing rainbow of a retro Apple screen, or a
 * modern blue circle with a white arrow, like the one on the Mac's login
 * screen. The retro one:  A smooth, saturated gradient from lime and yellow through orange and
 * hot pink to violet and cyan, scan lines across it, a bloom around it, and a
 * dark arrow that turns to point down when the details are open.
 */
function DetailsArrow({
  open,
  controls,
  onClick,
}: {
  open: boolean;
  controls: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      className="xp-arrow"
      aria-expanded={open}
      aria-controls={controls}
      aria-label={open ? "Hide details" : "Show details"}
      onClick={onClick}
    >
      <svg viewBox="0 0 28 28" aria-hidden="true">
        <defs>
          <linearGradient id="xp-crt" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#b6e83c" />
            <stop offset="0.2" stopColor="#ffd60a" />
            <stop offset="0.4" stopColor="#ff9f0a" />
            <stop offset="0.58" stopColor="#ff375f" />
            <stop offset="0.76" stopColor="#d63bf0" />
            <stop offset="1" stopColor="#22d3ff" />
          </linearGradient>
          <pattern
            id="xp-scan"
            width="28"
            height="2"
            patternUnits="userSpaceOnUse"
          >
            <rect width="28" height="1" fill="#000" opacity="0.24" />
          </pattern>
          <clipPath id="xp-disc">
            <circle cx="14" cy="14" r="13" />
          </clipPath>
        </defs>
        <g className="xp-retro">
          <g clipPath="url(#xp-disc)">
            <rect width="28" height="28" fill="url(#xp-crt)" />
            <rect width="28" height="28" fill="url(#xp-scan)" />
            <ellipse cx="11" cy="5" rx="12" ry="6" fill="#fff" opacity="0.2" />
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
        </g>
        <g className="xp-modern">
          <defs>
            <linearGradient id="xp-blue" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#5eb2ff" />
              <stop offset="1" stopColor="#0a6fe6" />
            </linearGradient>
            <clipPath id="xp-blue-disc">
              <circle cx="14" cy="14" r="13" />
            </clipPath>
          </defs>
          <g clipPath="url(#xp-blue-disc)">
            <rect width="28" height="28" fill="url(#xp-blue)" />
            <ellipse cx="11" cy="5" rx="12" ry="6" fill="#fff" opacity="0.24" />
          </g>
          <circle
            cx="14"
            cy="14"
            r="12.6"
            fill="none"
            stroke="rgb(255 255 255 / 35%)"
            strokeWidth="0.8"
          />
          <g className="xp-arrow-glyph">
            <path
              d="M8.6 14h10.8M15.2 9.6 19.6 14l-4.4 4.4"
              fill="none"
              stroke="#fff"
              strokeWidth="2.4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </g>
        </g>
      </svg>
    </button>
  );
}

const bold = (line: string) =>
  line
    .split("**")
    .map((part, index) =>
      index % 2 === 1 ? <strong key={index}>{part}</strong> : part,
    );

/** Desktop's career timeline: roles down a spine of framed logos, newest first. */
export function ExperienceTimeline() {
  const [open, setOpen] = useState<Record<string, boolean>>({});
  return (
    <section
      id="experience"
      className="portfolio-section experience-section xp-section"
    >
      <SectionHeading>where I&rsquo;ve worked / experience.</SectionHeading>
      <ol className="xp">
        {experiences.map((role) => {
          const info = impact[role.id];
          const expanded = Boolean(open[role.id]);
          return (
            <li key={role.id} className="xp-item" data-open={expanded}>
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
                    <time>{role.date}</time>
                    <span>{role.location}</span>
                  </div>
                </header>
                <div className="xp-lead">
                  {info && <p className="xp-headline">{info}</p>}
                  <DetailsArrow
                    open={expanded}
                    controls={`xp-${role.id}`}
                    onClick={() =>
                      setOpen((current) => ({
                        ...current,
                        [role.id]: !current[role.id],
                      }))
                    }
                  />
                </div>
                <div
                  id={`xp-${role.id}`}
                  className="xp-collapse"
                  aria-hidden={!expanded}
                  inert={!expanded}
                >
                  <div className="xp-collapse-inner">
                    <ul className="xp-bullets">
                      {role.description.map((line) => (
                        <li key={line}>{bold(line)}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
