import { useCallback, useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { CommandMenu } from "./components/CommandMenu";
import { DockNav } from "./components/DockNav";
import { MenuBar } from "./components/MenuBar";
import { MobileNav } from "./components/MobileNav";
import { BlogSection } from "./components/sections/BlogSection";
import { ExperienceSection } from "./components/sections/ExperienceSection";
import { ExperienceTimeline } from "./components/sections/ExperienceTimeline";
import { HighlightsSection } from "./components/sections/HighlightsSection";
import { GitHubActivitySection } from "./components/sections/GitHubActivitySection";
import { HackathonsSection } from "./components/sections/HackathonsSection";
// import { OpenSourceSection } from "./components/sections/OpenSourceSection";
import { ProfileHeader } from "./components/sections/ProfileHeader";
import { AboutSection } from "./components/about/AboutSection";
import { HelloIntro, shouldPlayIntro } from "./components/intro/HelloIntro";
import { useMediaQuery } from "./hooks/useMediaQuery";
import { InsightsSection } from "./components/sections/InsightsSection";
import { ProjectsSection } from "./components/sections/ProjectsSection";
import { QuoteSection } from "./components/sections/QuoteSection";
import { SiteFooter } from "./components/sections/SiteFooter";
import { SkillsSection } from "./components/sections/SkillsSection";
import { ResumeDialog } from "./components/ResumeDialog";
import { DesignLab } from "./components/DesignLab";
import { transitionTheme } from "./lib/theme-transition";

export function App() {
  const [commandsOpen, setCommandsOpen] = useState(false);
  const [resumeOpen, setResumeOpen] = useState(false);
  // Desktop is getting the new About me; phones keep their own header for now.
  const desktop = useMediaQuery("(min-width: 768px)");
  const [intro, setIntro] = useState(
    () =>
      !document.documentElement.classList.contains("blog-return") &&
      shouldPlayIntro(),
  );
  const endIntro = useCallback(() => setIntro(false), []);
  const [light, setLight] = useState(() => {
    try {
      return localStorage.getItem("portfolio-theme") === "light";
    } catch {
      return false;
    }
  });
  const switching = useRef(false);
  const toggleTheme = () => {
    // Ignore repeat clicks until the wipe has finished.
    if (switching.current) return;
    switching.current = true;
    window.setTimeout(() => {
      switching.current = false;
    }, 700);

    const nextLight = !light;
    transitionTheme(() => {
      document.documentElement.dataset.theme = nextLight ? "light" : "dark";
      flushSync(() => setLight(nextLight));
    });
  };
  useEffect(() => {
    const theme = light ? "light" : "dark";
    document.documentElement.dataset.theme = theme;
    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute("content", light ? "#ffffff" : "#000000");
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
        setCommandsOpen((value) => !value);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  return (
    <div className="portfolio-shell">
      <a className="skip-link" href="#experience">
        Skip to experience
      </a>
      <MobileNav light={light} onToggleTheme={toggleTheme} />
      {desktop && (
        <DockNav
          light={light}
          onToggleTheme={toggleTheme}
          onOpenCommands={() => setCommandsOpen(true)}
          onOpenResume={() => setResumeOpen(true)}
        />
      )}
      <main id="top" className="portfolio-column">
        <MenuBar
          light={light}
          onToggleTheme={toggleTheme}
          onOpenCommands={() => setCommandsOpen(true)}
        />
        {desktop ? (
          <AboutSection
            onOpenResume={() => setResumeOpen(true)}
            onSayHello={() => setIntro(true)}
          />
        ) : (
          <ProfileHeader onOpenResume={() => setResumeOpen(true)} />
        )}
        {desktop ? <ExperienceTimeline /> : <ExperienceSection />}
        <ProjectsSection />
        <HackathonsSection />
        <GitHubActivitySection />
        {/* <OpenSourceSection /> */}
        <SkillsSection />
        <BlogSection />
        <HighlightsSection />
        <InsightsSection />
        <footer>
          <QuoteSection />
          <div className="footer-dots"></div>
        </footer>
      </main>
      <SiteFooter onOpenResume={() => setResumeOpen(true)} />
      {desktop && <DesignLab onPlayIntro={() => setIntro(true)} />}
      {intro && <HelloIntro onDone={endIntro} />}
      <CommandMenu
        open={commandsOpen}
        onClose={() => setCommandsOpen(false)}
        onToggleTheme={toggleTheme}
        onOpenResume={() => setResumeOpen(true)}
      />
      <ResumeDialog open={resumeOpen} onClose={() => setResumeOpen(false)} />
    </div>
  );
}
