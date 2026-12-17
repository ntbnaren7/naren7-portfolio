import { useCallback, useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { CommandMenu } from "./components/CommandMenu";
import { DesignLab } from "./components/DesignLab";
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
import { SiteFooter } from "./components/sections/SiteFooter";
import { SkillsSection } from "./components/sections/SkillsSection";
import { profile } from "./data/portfolio";
import { ResumeDialog } from "./components/ResumeDialog";
import { Icon } from "./components/ui/Icon";
import {
  getVisibleSurveyPoints,
  ThemeSurveyPoints,
  type SurveyPoint,
} from "./components/ui/ThemeSurveyPoints";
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
  const [surveyPoints, setSurveyPoints] = useState<SurveyPoint[]>([]);
  const surveyTimer = useRef<number | undefined>(undefined);
  const [light, setLight] = useState(() => {
    try {
      return localStorage.getItem("portfolio-theme") === "light";
    } catch {
      return false;
    }
  });
  const toggleTheme = () => {
    if (surveyTimer.current !== undefined) return;

    const nextLight = !light;
    const theme = nextLight ? "light" : "dark";
    const updateTheme = () => {
      document.documentElement.dataset.theme = theme;
      flushSync(() => setLight(nextLight));
    };
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      transitionTheme(updateTheme);
      return;
    }

    const settleTheme = () => {
      transitionTheme(updateTheme);
      // Ignore repeat clicks until the crossfade has finished.
      surveyTimer.current = window.setTimeout(() => {
        surveyTimer.current = undefined;
      }, 400);
    };
    const points = getVisibleSurveyPoints();
    if (points.length === 0) {
      settleTheme();
      return;
    }

    setSurveyPoints(points);
    surveyTimer.current = window.setTimeout(() => {
      flushSync(() => setSurveyPoints([]));
      settleTheme();
    }, 600);
  };
  useEffect(() => () => window.clearTimeout(surveyTimer.current), []);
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
      {desktop && <DesignLab onPlayIntro={() => setIntro(true)} />}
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
          <div className="quote full-divider">
            <blockquote>"{profile.quote}"</blockquote>
            <p>
              <span />
              {profile.quoteAuthor}
              <span />
            </p>
          </div>
          <SiteFooter />
          <div className="footer-dots">
            <a
              className="design-credit"
              href="https://www.ashutoshx7.me/"
              target="_blank"
              rel="noopener noreferrer"
            >
              Design by ashutoshx7
              <Icon name="arrow-up-right" size={13} />
            </a>
          </div>
        </footer>
      </main>
      <ThemeSurveyPoints points={surveyPoints} />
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
