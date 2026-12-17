import {
  BookOpen,
  BriefcaseBusiness,
  House,
  Moon,
  ScrollText,
  Search,
  Sun,
} from "lucide-react";
import { PaperStarIcon } from "./DockIcons";
import type { ReactNode } from "react";
import { pinActiveSection, useActiveSection } from "../hooks/useActiveSection";
import { playSound } from "../lib/sounds";
import "../styles/dock-nav.css";

// Home, Experience, Blogs and Resume use Lucide's house, business briefcase,
// open book and scroll (the same library as the Mohan SP dock); Projects has the paper-cut
// star from his dock.
// The dock keeps only what a recruiter, founder or CTO goes looking for:
// the work history, the things built, the writing, and the resume.
// The sparkle is the signature star, for Projects.
// Everything else (skills, hackathons, highlights) is still on the page and in
// the search.
const sections: { id: string; label: string; Icon: () => ReactNode }[] = [
  {
    id: "experience",
    label: "Experience",
    Icon: () => <BriefcaseBusiness className="dock-icon" strokeWidth={2} />,
  },
  { id: "projects", label: "Projects", Icon: PaperStarIcon },
  {
    id: "blogs",
    label: "Blogs",
    Icon: () => <BookOpen className="dock-icon" strokeWidth={2} />,
  },
];

/**
 * The bottom dock: the few sections that matter most, the resume, search and
 * the theme toggle, as a floating row of icons with the six-colour outline. Shown in place of the menu bar when the
 * design lab sets `data-nav="dock"` (see dock-nav.css).
 */
export function DockNav({
  light,
  onToggleTheme,
  onOpenCommands,
  onOpenResume,
  base = "",
  current,
}: {
  /** Where the sections live: "" on the home page, "/" from another page. */
  base?: string;
  /** Pins the highlighted section (for pages that are not the home page). */
  current?: string;
  light: boolean;
  onToggleTheme: () => void;
  onOpenCommands: () => void;
  onOpenResume: () => void;
}) {
  const scrolled = useActiveSection();
  const active = current ?? scrolled;
  return (
    <nav className="dock-nav" aria-label="Page sections">
      <a
        href={`${base}#top`}
        data-label="Home"
        aria-label="Back to top"
        onClick={() => playSound("click")}
      >
        <House className="dock-icon" strokeWidth={2} />
      </a>
      {sections.map(({ id, label, Icon }) => {
        return (
          <a
            key={id}
            href={`${base}#${id}`}
            data-label={label}
            aria-label={label}
            aria-current={active === id ? "location" : undefined}
            onClick={() => {
              playSound("click");
              pinActiveSection(id);
            }}
          >
            <Icon />
          </a>
        );
      })}
      <button
        type="button"
        data-label="Resume"
        aria-label="View resume"
        aria-haspopup="dialog"
        aria-controls="resume-preview"
        onClick={() => {
          playSound("click");
          onOpenResume();
        }}
      >
        <ScrollText className="dock-icon" strokeWidth={2} />
      </button>
      <span className="dock-nav-divider" aria-hidden="true" />
      <button
        type="button"
        data-label="Search"
        aria-label="Open command menu"
        aria-keyshortcuts="Meta+K Control+K"
        onClick={() => {
          playSound("click");
          onOpenCommands();
        }}
      >
        <Search className="dock-icon" strokeWidth={2} />
      </button>
      <button
        type="button"
        data-label={light ? "Dark" : "Light"}
        aria-label={`Switch to ${light ? "dark" : "light"} theme`}
        onClick={() => {
          playSound("pop");
          onToggleTheme();
        }}
      >
        {light ? (
          <Moon className="dock-icon" strokeWidth={2} />
        ) : (
          <Sun className="dock-icon" strokeWidth={2} />
        )}
      </button>
    </nav>
  );
}
