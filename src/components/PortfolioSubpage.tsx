import { lazy, Suspense, useEffect, useState, type ReactNode } from "react";
import { flushSync } from "react-dom";
import { ArrowLeft } from "lucide-react";
import { CommandMenu } from "./CommandMenu";
import { DockNav } from "./DockNav";
import { MobileNav } from "./MobileNav";
import { Icon } from "./ui/Icon";
import { LiveClock } from "./ui/LiveClock";
import { transitionTheme } from "../lib/theme-transition";
import "../styles/shadcn.css";
import "../styles/global.css";
import "../styles/blog.css";
import "../styles/subpage.css";
import "../styles/mobile.css";

const ResumeDialog = lazy(() =>
  import("./ResumeDialog").then(({ ResumeDialog }) => ({
    default: ResumeDialog,
  })),
);

export function PortfolioSubpage({
  label,
  backHref,
  backLabel = "Back to portfolio",
  accent,
  layout,
  current,
  children,
}: {
  label: ReactNode;
  backHref: string;
  backLabel?: string;
  accent?: string;
  layout?: string;
  /** The home-page section this page belongs to, shown current in the bar. */
  current?: string;
  children: ReactNode;
}) {
  const [commandsOpen, setCommandsOpen] = useState(false);
  const [resumeOpen, setResumeOpen] = useState(false);
  const [light, setLight] = useState(() => {
    try {
      return localStorage.getItem("portfolio-theme") === "light";
    } catch {
      return false;
    }
  });

  useEffect(() => {
    const theme = light ? "light" : "dark";
    document.documentElement.dataset.theme = theme;
    try {
      localStorage.setItem("portfolio-theme", theme);
    } catch {
      /* Theme still works without storage. */
    }
  }, [light]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setCommandsOpen((open) => !open);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  // Escape, or a click on the desk beside the page, goes back to where the
  // visitor came from (the same place as the back button).
  useEffect(() => {
    const leave = () => window.location.assign(backHref);
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape" || event.defaultPrevented) return;
      if (commandsOpen || resumeOpen) return;
      if (document.querySelector('[role="dialog"], dialog[open]')) return;
      const target = event.target as HTMLElement | null;
      if (target?.closest("input, textarea, select, [contenteditable]")) return;
      leave();
    };
    const onClick = (event: MouseEvent) => {
      if (event.button !== 0 || window.innerWidth < 768) return;
      const target = event.target as HTMLElement | null;
      if (!target) return;
      if (
        target.closest(".blog-column, .dock-nav, [role='dialog'], dialog") ||
        document.querySelector('[role="dialog"], dialog[open]')
      )
        return;
      leave();
    };
    window.addEventListener("keydown", onKey);
    document.addEventListener("click", onClick);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.removeEventListener("click", onClick);
    };
  }, [backHref, commandsOpen, resumeOpen]);

  const toggleTheme = () => {
    const nextLight = !light;
    transitionTheme(() => {
      document.documentElement.dataset.theme = nextLight ? "light" : "dark";
      flushSync(() => setLight(nextLight));
    });
  };

  return (
    <div
      className="portfolio-shell blog-shell"
      data-accent={accent}
      data-layout={layout}
    >
      <MobileNav light={light} onToggleTheme={toggleTheme} />
      <main className="portfolio-column blog-column">
        <div className="sp-crumb">
          <a href={backHref} aria-label={backLabel} title={backLabel}>
            <ArrowLeft size={16} strokeWidth={2.2} aria-hidden="true" />
          </a>
          <div className="sp-crumb-label">{label}</div>
          <kbd className="sp-esc" aria-hidden="true">
            esc
          </kbd>
        </div>
        <div className="blog-dot-banner full-divider">
          <LiveClock />
        </div>
        <header className="blog-page-header full-divider">
          <a className="framed-button" href={backHref} aria-label={backLabel}>
            <ArrowLeft size={16} aria-hidden="true" />
          </a>
          <div className="blog-page-label">{label}</div>
          <div className="profile-controls">
            <button
              className="command-trigger framed-button"
              type="button"
              onClick={() => setCommandsOpen(true)}
              aria-label="Open command menu"
              aria-keyshortcuts="Meta+K Control+K"
            >
              <span aria-hidden="true">⌘</span> K
            </button>
            <button
              className="theme-toggle"
              type="button"
              onClick={toggleTheme}
              aria-label={`Switch to ${light ? "dark" : "light"} theme`}
            >
              <Icon name={light ? "moon" : "sun"} size={18} />
            </button>
          </div>
        </header>

        {children}
      </main>
      <DockNav
        light={light}
        onToggleTheme={toggleTheme}
        onOpenCommands={() => setCommandsOpen(true)}
        onOpenResume={() => setResumeOpen(true)}
        base="/"
        current={current}
      />
      <CommandMenu
        open={commandsOpen}
        onClose={() => setCommandsOpen(false)}
        onToggleTheme={toggleTheme}
        onOpenResume={() => setResumeOpen(true)}
        sectionBase="/"
      />
      {resumeOpen && (
        <Suspense fallback={null}>
          <ResumeDialog open onClose={() => setResumeOpen(false)} />
        </Suspense>
      )}
    </div>
  );
}
