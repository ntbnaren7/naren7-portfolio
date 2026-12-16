import {
  BookOpen,
  Briefcase,
  FolderOpen,
  House,
  Moon,
  Search,
  Sparkles,
  Star,
  Sun,
  Trophy,
  type LucideIcon,
} from "lucide-react";
import { sections } from "../data/portfolio";
import { pinActiveSection, useActiveSection } from "../hooks/useActiveSection";
import { playSound } from "../lib/sounds";
import "../styles/dock-nav.css";

// One icon for each section, in the same order as the menu bar.
const icons: Record<string, LucideIcon> = {
  experience: Briefcase,
  projects: FolderOpen,
  hackathons: Trophy,
  skills: Sparkles,
  blogs: BookOpen,
  highlights: Star,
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
        onMouseEnter={() => playSound("tick")}
        onClick={() => playSound("click")}
      >
        <House size={19} strokeWidth={1.8} aria-hidden="true" />
      </a>
      {sections.map(({ id, label }) => {
        const Icon = icons[id] ?? Star;
        return (
          <a
            key={id}
            href={`#${id}`}
            data-label={label}
            aria-label={label}
            aria-current={active === id ? "location" : undefined}
            onMouseEnter={() => playSound("tick")}
            onClick={() => {
              playSound("click");
              pinActiveSection(id);
            }}
          >
            <Icon size={19} strokeWidth={1.8} aria-hidden="true" />
          </a>
        );
      })}
      <span className="dock-nav-divider" aria-hidden="true" />
      <button
        type="button"
        data-label="Search"
        aria-label="Open command menu"
        aria-keyshortcuts="Meta+K Control+K"
        onMouseEnter={() => playSound("tick")}
        onClick={() => {
          playSound("click");
          onOpenCommands();
        }}
      >
        <Search size={18} strokeWidth={1.8} aria-hidden="true" />
      </button>
      <button
        type="button"
        data-label={light ? "Dark" : "Light"}
        aria-label={`Switch to ${light ? "dark" : "light"} theme`}
        onMouseEnter={() => playSound("tick")}
        onClick={() => {
          playSound("pop");
          onToggleTheme();
        }}
      >
        {light ? (
          <Moon size={18} strokeWidth={1.8} aria-hidden="true" />
        ) : (
          <Sun size={19} strokeWidth={1.8} aria-hidden="true" />
        )}
      </button>
    </nav>
  );
}
