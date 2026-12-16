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
      ["megacity", "Megacity"],
      ["liquid-sunset", "Sunset"],
      ["taillight", "Taillight"],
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
    key: "dates",
    label: "Experience dates",
    options: [
      ["long", "Jun 2026"],
      ["short", "Jun ’26"],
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
  {
    key: "desk",
    label: "Background",
    options: [
      ["plain", "Plain"],
      ["grain", "Film grain"],
      ["aurora", "Aurora"],
      ["pinstripe", "Pinstripe"],
      ["crt", "CRT"],
      ["leak", "Light leak"],
    ],
  },
  {
    key: "leak",
    label: "Light leak width",
    options: [
      ["1", "1px"],
      ["2", "2px"],
      ["3", "3px"],
      ["4", "4px"],
      ["5", "5px"],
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
    dates: read("dates", "long"),
    arrow: read("arrow", "retro"),
    nav: read("nav", "top"),
    sticker: read("sticker", "on"),
    frame: read("frame", "3"),
    leak: read("leak", "5"),
    desk: read("desk", "plain"),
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
