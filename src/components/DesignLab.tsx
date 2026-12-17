import { useState } from "react";
import { clickPresets } from "../lib/click-presets";
import { setClickPreset } from "../lib/sounds";
import "../styles/design-lab.css";

// TEMPORARY dev tool: replays the hello intro and auditions the click
// recordings. Remove before launch.
function saved() {
  try {
    const id = localStorage.getItem("portfolio-lab-click");
    if (clickPresets.some(([value]) => value === id)) return id!;
  } catch {
    /* The default applies. */
  }
  return "creme";
}

export function DesignLab({ onPlayIntro }: { onPlayIntro: () => void }) {
  const [click, setClick] = useState(saved);
  const index = clickPresets.findIndex(([id]) => id === click);

  const pick = (id: string) => {
    setClick(id);
    void setClickPreset(id);
  };
  const step = (by: number) =>
    pick(
      clickPresets[(index + by + clickPresets.length) % clickPresets.length][0],
    );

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
      <aside className="design-lab" data-open>
        <div className="design-lab-group">
          <p>
            Click sound · {index + 1} of {clickPresets.length}
          </p>
          <select
            className="design-lab-select"
            value={click}
            onChange={(event) => pick(event.target.value)}
            aria-label="Click sound"
          >
            {clickPresets.map(([id, label]) => (
              <option key={id} value={id}>
                {label}
              </option>
            ))}
          </select>
          <div role="group" aria-label="Step through the clicks">
            <button type="button" onClick={() => step(-1)}>
              ‹ Prev
            </button>
            <button type="button" onClick={() => step(1)}>
              Next ›
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}
