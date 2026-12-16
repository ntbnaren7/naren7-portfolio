import { useEffect, useState } from "react";
import "../styles/design-lab.css";

// TEMPORARY: switches between finishes still under review. Each choice is a
// `data-*` attribute on <html>, kept in localStorage. Remove once decided.
const groups = [
  {
    key: "banner",
    label: "Banner",
    options: [
      ["sky", "Sky"],
      ["liquid-sunset", "Sunset"],
      ["taillight", "Taillight"],
      ["megacity", "Megacity"],
      ["minidisc", "MiniDisc"],
    ],
  },
  {
    key: "icons",
    label: "Icons",
    options: [
      ["glass", "Glass"],
      ["dock", "Dock"],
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
    ],
  },
] as const;

type Key = (typeof groups)[number]["key"];

const storageKey = (key: Key) => `portfolio-lab-${key}`;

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

export function DesignLab() {
  const [open, setOpen] = useState(true);
  const [values, setValues] = useState<Record<Key, string>>(() => ({
    banner: read("banner", "sky"),
    icons: read("icons", "glass"),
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
                    setValues((current) => ({ ...current, [group.key]: value }))
                  }
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
        ))}
    </aside>
  );
}
