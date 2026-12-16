import { BookOpen, FolderOpen, House, ScrollText } from "lucide-react";
import {
  MoonIcon,
  SearchIcon,
  SparkleIcon,
  SunIcon,
  WorkerIcon,
} from "./DockIcons";
import type { ReactNode } from "react";
import { profile } from "../data/portfolio";
import { pinActiveSection, useActiveSection } from "../hooks/useActiveSection";
import { playSound } from "../lib/sounds";
import "../styles/dock-nav.css";

// Home, Projects, Blogs and Resume use Lucide's house, open folder, open book
// and scroll, the same set the Mohan SP dock uses; the Experience icon, a
// person at a laptop, is drawn here.
// The dock keeps only what a recruiter, founder or CTO goes looking for:
// the work history, the things built, the writing, and the resume.
// The sparkle is the signature star: Madly, the community.
// Everything else (skills, hackathons, highlights) is still on the page and in
// the search.
const sections: { id: string; label: string; Icon: () => ReactNode }[] = [
  { id: "experience", label: "Experience", Icon: WorkerIcon },
  {
    id: "projects",
    label: "Projects",
    Icon: () => <FolderOpen className="dock-icon" strokeWidth={2} />,
  },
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
        <House className="dock-icon" strokeWidth={2} />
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
      <a
        href={profile.madlyUrl || "#top"}
        data-label="Madly"
        aria-label="Madly"
        {...(profile.madlyUrl ? { target: "_blank", rel: "noreferrer" } : {})}
        onClick={() => playSound("click")}
      >
        <SparkleIcon />
      </a>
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
