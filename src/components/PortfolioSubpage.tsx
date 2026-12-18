import { lazy, Suspense, useEffect, useState, type ReactNode } from "react";
import { flushSync } from "react-dom";
import { ArrowLeft } from "lucide-react";
import { CommandMenu } from "./CommandMenu";
import { DockNav } from "./DockNav";
import { Icon } from "./ui/Icon";
import { LiveClock } from "./ui/LiveClock";
import { SiteFooter } from "./sections/SiteFooter";
import { transitionTheme } from "../lib/theme-transition";
import "../styles/shadcn.css";
import "../styles/global.css";
import "../styles/blog.css";
import "../styles/subpage.css";
import "../styles/light.css";
import "../styles/mobile-shared.css";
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
  footer,
  children,
}: {
  label: ReactNode;
  backHref: string;
  backLabel?: string;
  accent?: string;
  layout?: string;
  /** The home-page section this page belongs to, shown current in the bar. */
  current?: string;
  /** Ends the page with the home page's footer (the pixel city), with this
   * line over its links. */
  footer?: string;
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

  // Escape goes back to where the visitor came from, the same place as the
  // back button. Those are the only two ways out of a subpage.
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape" || event.defaultPrevented) return;
      if (commandsOpen || resumeOpen) return;
      if (document.querySelector('[role="dialog"], dialog[open]')) return;
      const target = event.target as HTMLElement | null;
      if (target?.closest("input, textarea, select, [contenteditable]")) return;
      window.location.assign(backHref);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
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
      <main className="portfolio-column blog-column">
        <div className="sp-crumb">
          <a href={backHref} aria-label={backLabel} title={backLabel}>
            <ArrowLeft size={16} strokeWidth={2.2} aria-hidden="true" />
          </a>
          <div className="sp-crumb-label">{label}</div>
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
      {footer && (
        <SiteFooter
          onOpenResume={() => setResumeOpen(true)}
          base="/"
          title={footer}
        />
      )}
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
