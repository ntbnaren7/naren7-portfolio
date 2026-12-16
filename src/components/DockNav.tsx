import {
  BriefcaseIcon,
  DocumentIcon,
  HomeIcon,
  MoonIcon,
  SearchIcon,
  SparkleIcon,
  SunIcon,
  TrophyIcon,
} from "./DockIcons";
import type { ReactNode } from "react";
import { pinActiveSection, useActiveSection } from "../hooks/useActiveSection";
import { playSound } from "../lib/sounds";
import "../styles/dock-nav.css";

// The dock keeps only what a recruiter, founder or CTO goes looking for:
// the work history, the things built, the proof of shipping, and the resume.
// Everything else (skills, blogs, highlights) is still on the page and in
// the search.
const sections: { id: string; label: string; Icon: () => ReactNode }[] = [
  { id: "experience", label: "Experience", Icon: BriefcaseIcon },
  { id: "projects", label: "Projects", Icon: SparkleIcon },
  { id: "hackathons", label: "Hackathons", Icon: TrophyIcon },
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
}: {
  light: boolean;
  onToggleTheme: () => void;
  onOpenCommands: () => void;
  onOpenResume: () => void;
}) {
  const active = useActiveSection();
  return (
    <nav className="dock-nav" aria-label="Page sections">
      <a
        href="#top"
        data-label="Home"
        aria-label="Back to top"
        onClick={() => playSound("click")}
      >
        <HomeIcon />
      </a>
      {sections.map(({ id, label, Icon }) => {
        return (
          <a
            key={id}
            href={`#${id}`}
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
        <DocumentIcon />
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
        <SearchIcon />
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
        {light ? <MoonIcon /> : <SunIcon />}
      </button>
    </nav>
  );
}
