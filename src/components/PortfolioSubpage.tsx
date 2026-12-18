import "../styles/shadcn.css";
import "../styles/global.css";
import "../styles/blog.css";
import "../styles/subpage.css";
import { lazy, Suspense, useEffect, type ReactNode } from "react";
import { ArrowLeft } from "lucide-react";
import { CommandMenu } from "./CommandMenu";
import { DockNav } from "./DockNav";
import { SiteFooter } from "./sections/SiteFooter";
import { usePageControls } from "../hooks/usePageControls";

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
  const {
    light,
    toggleTheme,
    commandsOpen,
    openCommands,
    closeCommands,
    resumeOpen,
    openResume,
    closeResume,
  } = usePageControls();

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

        {children}
      </main>
      {footer && (
        <SiteFooter onOpenResume={openResume} base="/" title={footer} />
      )}
      <DockNav
        light={light}
        onToggleTheme={toggleTheme}
        onOpenCommands={openCommands}
        onOpenResume={openResume}
        base="/"
        current={current}
      />
      <CommandMenu
        open={commandsOpen}
        onClose={closeCommands}
        onToggleTheme={toggleTheme}
        onOpenResume={openResume}
        sectionBase="/"
      />
      {resumeOpen && (
        <Suspense fallback={null}>
          <ResumeDialog open onClose={closeResume} />
        </Suspense>
      )}
    </div>
  );
}
