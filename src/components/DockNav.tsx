import {
  BookIcon,
  BriefcaseIcon,
  FolderIcon,
  HomeIcon,
  MoonIcon,
  SearchIcon,
  SparklesIcon,
  StarIcon,
  SunIcon,
  TrophyIcon,
} from "./DockIcons";
import type { ReactNode } from "react";
import { sections } from "../data/portfolio";
import { pinActiveSection, useActiveSection } from "../hooks/useActiveSection";
import { playSound } from "../lib/sounds";
import "../styles/dock-nav.css";

// One icon for each section, in the same order as the menu bar.
const icons: Record<string, () => ReactNode> = {
  experience: BriefcaseIcon,
  projects: FolderIcon,
  hackathons: TrophyIcon,
  skills: SparklesIcon,
  blogs: BookIcon,
  highlights: StarIcon,
};

/**
 * The bottom dock: the same navigation as the menu bar as a floating pill of
 * icons, with the six-colour outline. Shown in place of the menu bar when the
 * design lab sets `data-nav="dock"` (see dock-nav.css).
 */
export function DockNav({
  light,
  onToggleTheme,
  onOpenCommands,
}: {
  light: boolean;
  onToggleTheme: () => void;
  onOpenCommands: () => void;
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
      {sections.map(({ id, label }) => {
        const Icon = icons[id] ?? StarIcon;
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
