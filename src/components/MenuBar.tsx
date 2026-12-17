import { playSound } from "../lib/sounds";
import { useEffect, useState } from "react";
import { sections } from "../data/portfolio";
import { pinActiveSection, useActiveSection } from "../hooks/useActiveSection";
import { Moon, Search, Sun } from "lucide-react";
import "../styles/menu-bar.css";

// A 12×12 one-bit knight's helm, the bar's mark.
const helm =
  "M4 0h4v1h-4zM2 1h8v1h-8zM1 2h10v1h-10zM1 3h10v1h-10zM0 4h12v1h-12zM0 5h1v1h-1zM11 5h1v1h-1zM0 6h12v1h-12zM0 7h4v1h-4zM5 7h2v1h-2zM8 7h4v1h-4zM0 8h12v1h-12zM0 9h4v1h-4zM5 9h2v1h-2zM8 9h4v1h-4zM1 10h10v1h-10zM2 11h8v1h-8z";

const dayFormat = new Intl.DateTimeFormat(undefined, {
  weekday: "short",
  day: "numeric",
  month: "short",
});
const timeFormat = new Intl.DateTimeFormat(undefined, {
  hour: "numeric",
  minute: "2-digit",
});

/** "Wed 16 Dec", always in that order, like the Mac menu bar. */
function menuDay(date: Date) {
  const parts = dayFormat.formatToParts(date);
  const part = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find((item) => item.type === type)?.value ?? "";
  return `${part("weekday")} ${part("day")} ${part("month")}`;
}

/** The visitor's local date and time, updated on the minute. */
export function MenuClock() {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    let timer: number;
    const tick = () => {
      setNow(new Date());
      timer = window.setTimeout(tick, 60_000 - (Date.now() % 60_000) + 50);
    };
    timer = window.setTimeout(tick, 60_000 - (Date.now() % 60_000) + 50);
    return () => window.clearTimeout(timer);
  }, []);

  return (
    <time className="menu-bar-clock" dateTime={now.toISOString()}>
      <span>{menuDay(now)}</span>
      <span>{timeFormat.format(now)}</span>
    </time>
  );
}

/** Desktop's menu bar: today's frosted glass over the old one-bit details. */
export function MenuBar({
  light,
  onToggleTheme,
  onOpenCommands,
  base = "",
  current,
}: {
  light: boolean;
  onToggleTheme: () => void;
  onOpenCommands: () => void;
  /** Where the sections live: "" on the home page, "/" from another page. */
  base?: string;
  /** Pins the highlighted section (for pages that are not the home page). */
  current?: string;
}) {
  const scrolled = useActiveSection();
  const active = current ?? scrolled;
  return (
    <nav className="menu-bar" aria-label="Page sections">
      <a
        className="menu-bar-mark"
        href={`${base}#top`}
        aria-label="naren7, back to top"
      >
        <svg
          viewBox="0 0 12 12"
          width={15}
          height={15}
          shapeRendering="crispEdges"
          aria-hidden="true"
        >
          <path d={helm} />
        </svg>
        <span>naren7</span>
      </a>
      <div className="menu-bar-menus">
        {sections.map(({ id, label }) => (
          <a
            key={id}
            href={`${base}#${id}`}
            onClick={() => {
              playSound("click");
              pinActiveSection(id);
            }}
            aria-current={active === id ? "location" : undefined}
          >
            {label}
          </a>
        ))}
      </div>
      <div className="menu-bar-extras">
        <button
          type="button"
          onClick={() => {
            playSound("click");
            onOpenCommands();
          }}
          aria-label="Open command menu"
          aria-keyshortcuts="Meta+K Control+K"
          title="Search (⌘K)"
        >
          <Search size={15} strokeWidth={1.9} aria-hidden="true" />
        </button>
        <button
          type="button"
          onClick={() => {
            playSound("pop");
            onToggleTheme();
          }}
          aria-label={`Switch to ${light ? "dark" : "light"} theme`}
        >
          {light ? (
            <Moon size={15} strokeWidth={1.9} aria-hidden="true" />
          ) : (
            <Sun size={16} strokeWidth={1.9} aria-hidden="true" />
          )}
        </button>
        <MenuClock />
      </div>
    </nav>
  );
}
