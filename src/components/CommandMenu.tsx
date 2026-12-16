import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  BookOpen,
  BriefcaseBusiness,
  CalendarClock,
  Cpu,
  FolderOpen,
  Mail,
  ScrollText,
  Search,
  Star,
  SunMoon,
  Trophy,
} from "lucide-react";
import { FaDiscord, FaGithub, FaLinkedinIn } from "react-icons/fa";
import { FaXTwitter } from "react-icons/fa6";
import { profile, sections, socials } from "../data/portfolio";
import { pinActiveSection } from "../hooks/useActiveSection";
import { PaperStarIcon } from "./DockIcons";
import "../styles/command-menu.css";

// What each command says. Casual, a bit cheeky, never "Go to". The search
// still finds each by its plain name and a few keywords.
const sectionLines: Record<string, string> = {
  experience: "Nosey about where I’ve worked?",
  projects: "Poke around the things I’ve built",
  hackathons: "See me hack with strangers",
  skills: "Rummage through my toolbox",
  blogs: "Read my late-night thoughts",
  highlights: "The greatest hits, in one place",
};
const sectionKeywords: Record<string, string> = {
  experience: "work jobs career history teams",
  projects: "built apps side projects portfolio",
  hackathons: "hacks buildathon competitions wins",
  skills: "tech stack tools languages",
  blogs: "writing posts articles essays",
  highlights: "best top news",
};
const socialLines: Record<string, string> = {
  github: "Snoop through my code on GitHub",
  twitter: "Catch my hot takes on X",
  linkedin: "Be very professional with me on LinkedIn",
  discord: "Slide into my Discord",
};

const sectionIcons: Record<string, ReactNode> = {
  experience: <BriefcaseBusiness className="dock-icon" strokeWidth={2} />,
  projects: <FolderOpen className="dock-icon" strokeWidth={2} />,
  hackathons: <Trophy className="dock-icon" strokeWidth={2} />,
  skills: <Cpu className="dock-icon" strokeWidth={2} />,
  blogs: <BookOpen className="dock-icon" strokeWidth={2} />,
  highlights: <Star className="dock-icon" strokeWidth={2} />,
};
const socialIcons: Record<string, ReactNode> = {
  github: <FaGithub size={16} />,
  twitter: <FaXTwitter size={16} />,
  linkedin: <FaLinkedinIn size={16} />,
  discord: <FaDiscord size={16} />,
};

type Command = {
  group: string;
  label: string;
  keywords: string;
  href: string;
  icon: ReactNode;
  action?: () => void;
};

export function CommandMenu({
  open,
  onClose,
  onToggleTheme,
  onOpenResume,
  sectionBase = "",
}: {
  open: boolean;
  onClose: () => void;
  onToggleTheme: () => void;
  onOpenResume: () => void;
  sectionBase?: "" | "/";
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState(0);
  const commands: Command[] = [
    {
      group: "quick things",
      label: "Peek at my resume",
      keywords: "resume cv pdf hire",
      href: "",
      icon: <ScrollText className="dock-icon" strokeWidth={2} />,
      action: onOpenResume,
    },
    {
      group: "quick things",
      label: "Flip the lights, light or dark",
      keywords: "theme dark light mode toggle switch",
      href: "",
      icon: <SunMoon className="dock-icon" strokeWidth={2} />,
      action: onToggleTheme,
    },
    ...sections.map((section) => ({
      group: "jump to",
      label: sectionLines[section.id] ?? section.label,
      keywords: `${section.label} ${sectionKeywords[section.id] ?? ""}`,
      href: `${sectionBase}#${section.id}`,
      icon: sectionIcons[section.id] ?? (
        <Star className="dock-icon" strokeWidth={2} />
      ),
    })),
    ...socials.map((social) => ({
      group: "find me",
      label: socialLines[social.icon] ?? social.name,
      keywords: `${social.name} ${social.handle}`,
      href: social.url,
      icon: socialIcons[social.icon] ?? (
        <Star className="dock-icon" strokeWidth={2} />
      ),
    })),
    {
      group: "find me",
      label: "Drop me a message",
      keywords: "email mail contact write send",
      href: profile.contactUrl,
      icon: <Mail size={17} strokeWidth={1.9} />,
    },
    {
      group: "find me",
      label: "Grab a call with me, I don’t bite",
      keywords: "book call meeting calendar schedule intro talk",
      href: profile.bookingUrl,
      icon: <CalendarClock size={17} strokeWidth={1.9} />,
    },
    ...(profile.madlyUrl
      ? [
          {
            group: "find me",
            label: "Come build with us at madly.",
            keywords: "madly community server discord build space friends",
            href: profile.madlyUrl,
            icon: <PaperStarIcon />,
          },
        ]
      : []),
  ].filter((command) =>
    `${command.label} ${command.keywords}`
      .toLowerCase()
      .includes(query.toLowerCase()),
  );
  useEffect(() => {
    if (open) {
      dialog.current?.showModal();
      setQuery("");
      setSelected(0);
    } else dialog.current?.close();
  }, [open]);
  useEffect(() => {
    if (open)
      document
        .getElementById(`command-${selected}`)
        ?.scrollIntoView({ block: "nearest" });
  }, [open, selected]);
  const run = (index: number) => {
    const command = commands[index];
    if (!command) return;
    if (command.action) command.action();
    else if (command.href.startsWith("#")) {
      pinActiveSection(command.href.slice(1));
      document
        .querySelector(command.href)
        ?.scrollIntoView({ behavior: "smooth" });
      history.replaceState(null, "", command.href);
    } else if (
      command.href.startsWith("/#") ||
      command.href.startsWith("mailto:")
    ) {
      window.location.href = command.href;
    } else window.open(command.href, "_blank", "noopener,noreferrer");
    onClose();
  };
  return (
    <dialog
      ref={dialog}
      className="command-menu"
      onClose={onClose}
      aria-label="Command menu"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
      onKeyDown={(event) => {
        if (event.key === "ArrowDown" || event.key === "ArrowUp") {
          event.preventDefault();
          setSelected((index) =>
            commands.length
              ? (index +
                  (event.key === "ArrowDown" ? 1 : commands.length - 1)) %
                commands.length
              : 0,
          );
        }
        if (event.key === "Enter") {
          event.preventDefault();
          run(selected);
        }
      }}
    >
      <div className="command-search">
        <span className="cm-search-icon" aria-hidden="true">
          <Search className="dock-icon" strokeWidth={2} />
        </span>
        <input
          aria-label="Search commands"
          autoFocus
          placeholder="What are you after? Try “projects” or “resume”"
          value={query}
          onChange={(event) => {
            setQuery(event.target.value);
            setSelected(0);
          }}
          role="combobox"
          aria-expanded="true"
          aria-controls="command-results"
          aria-activedescendant={
            commands.length ? `command-${selected}` : undefined
          }
        />
        <button onClick={onClose} aria-label="Close command menu">
          esc
        </button>
      </div>
      <div
        className="command-results"
        role="listbox"
        id="command-results"
        aria-label="Commands"
      >
        {commands.map((command, i) => (
          <div key={command.label} role="presentation">
            {command.group !== commands[i - 1]?.group && (
              <p className="cm-group" aria-hidden="true">
                {command.group}
              </p>
            )}
            <button
              id={`command-${i}`}
              role="option"
              aria-selected={selected === i}
              className={selected === i ? "selected" : ""}
              onMouseMove={() => setSelected(i)}
              onClick={() => run(i)}
            >
              <span className="cm-icon">{command.icon}</span>
              <span className="cm-label">{command.label}</span>
              <span className="command-return">↵</span>
            </button>
          </div>
        ))}
        {!commands.length && (
          <p className="empty-state">
            Nothing here, but I like the curiosity. Try “projects”.
          </p>
        )}
      </div>
      <div className="command-hint">
        <span>
          <kbd>↑</kbd>
          <kbd>↓</kbd> to wander
        </span>
        <span>
          <kbd>↵</kbd> to go
        </span>
      </div>
    </dialog>
  );
}
