import { useEffect, useState } from "react";
import "../styles/design-lab.css";

// TEMPORARY: switches between finishes still under review. Each choice is a
// `data-*` attribute on <html>, kept in localStorage. Remove once decided.
const groups = [
  {
    key: "banner",
    label: "Banner",
    options: [
      ["random", "Random"],
      ["chrome-city", "Chrome city"],
      ["mercury", "Mercury"],
      ["silver-taillight", "Taillight"],
      ["i-will-win", "I will win"],
    ],
  },
  {
    key: "projects",
    label: "Projects",
    options: [
      ["cards", "Cards"],
      ["shelf", "1 · Shelf"],
      ["hero", "2 · Hero"],
      ["gallery", "3 · Gallery"],
      ["desktop", "4 · Desktop"],
    ],
  },
  {
    key: "hackathons",
    label: "Hackathons",
    options: [["cells", "Bento + cells"]],
  },
  {
    key: "skills",
    label: "Skills colour patch",
    options: [
      ["center", "Centre"],
      ["scatter", "Scattered"],
    ],
  },
  {
    key: "blogs",
    label: "Blogs",
    options: [
      ["contents", "1 · Contents"],
      ["plates", "2 · Plates"],
      ["window", "3 · Window"],
      ["peek", "4 · Peek"],
      ["chapters", "5 · Chapters"],
    ],
  },
  {
    key: "bentoline",
    label: "Bento borders",
    options: [
      ["plain", "Plain"],
      ["silver", "Silver bezel"],
    ],
  },
  {
    key: "pbtn",
    label: "Project buttons",
    options: [
      ["blue", "Blue"],
      ["cards", "Retro cards"],
    ],
  },
  {
    key: "nav",
    label: "Navigation",
    options: [
      ["top", "Top bar"],
      ["dock", "Bottom dock"],
    ],
  },
  {
    key: "arrow",
    label: "Details arrow",
    options: [
      ["retro", "Retro rainbow"],
      ["modern", "Modern blue"],
    ],
  },
  {
    key: "sticker",
    label: "Hello sticker",
    options: [
      ["on", "On"],
      ["off", "Off"],
    ],
  },
  {
    key: "frame",
    label: "Avatar frame",
    options: [
      ["3", "3px"],
      ["4", "4px"],
    ],
  },
] as const;

type Key = (typeof groups)[number]["key"];

// The banner changed its default (random), so it uses a fresh key and an old
// saved pick does not hold it back.
const storageKey = (key: Key) =>
  `portfolio-lab-${key === "banner" ? `${key}2` : key}`;

function read(key: Key, fallback: string) {
  const options: readonly (readonly string[])[] =
    groups.find((group) => group.key === key)?.options ?? [];
  try {
    const saved = localStorage.getItem(storageKey(key));
    return options.some(([value]) => value === saved) ? saved! : fallback;
  } catch {
    return fallback;
  }
}

export function DesignLab({ onPlayIntro }: { onPlayIntro: () => void }) {
  const [open, setOpen] = useState(true);
  const [values, setValues] = useState<Record<Key, string>>(() => ({
    banner: read("banner", "random"),
    arrow: read("arrow", "retro"),
    projects: read("projects", "cards"),
    hackathons: read("hackathons", "cells"),
    bentoline: read("bentoline", "plain"),
    blogs: read("blogs", "contents"),
    skills: read("skills", "center"),
    pbtn: read("pbtn", "blue"),
    nav: read("nav", "top"),
    sticker: read("sticker", "on"),
    frame: read("frame", "3"),
  }));

  useEffect(() => {
    const root = document.documentElement;
    for (const [key, value] of Object.entries(values)) {
      root.dataset[key] = value;
      try {
        localStorage.setItem(storageKey(key as Key), value);
      } catch {
        /* Still applies for this visit. */
      }
    }
  }, [values]);

  return (
    <>
      <button
        type="button"
        className="design-lab-play"
        onClick={onPlayIntro}
        aria-label="Play the hello intro"
      >
        <svg viewBox="0 0 10 10" aria-hidden="true">
          <path d="M2.5 1.2 8.6 5 2.5 8.8Z" />
        </svg>
        Play intro
      </button>
      <aside className="design-lab" data-open={open || undefined}>
        <button
          type="button"
          className="design-lab-toggle"
          onClick={() => setOpen((value) => !value)}
          aria-expanded={open}
        >
          Design lab
        </button>
        {open &&
          groups.map((group) => (
            <div key={group.key} className="design-lab-group">
              <p>{group.label}</p>
              <div role="radiogroup" aria-label={group.label}>
                {group.options.map(([value, label]) => (
                  <button
                    key={value}
                    type="button"
                    role="radio"
                    aria-checked={values[group.key] === value}
                    onClick={() =>
                      setValues((current) => ({
                        ...current,
                        [group.key]: value,
                      }))
                    }
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>
          ))}
      </aside>
    </>
  );
}
