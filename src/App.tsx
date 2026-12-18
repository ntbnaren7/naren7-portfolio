import { useCallback, useState } from "react";
import { CommandMenu } from "./components/CommandMenu";
import { DockNav } from "./components/DockNav";
import { BlogSection } from "./components/sections/BlogSection";
import { ExperienceTimeline } from "./components/sections/ExperienceTimeline";
import { HighlightsSection } from "./components/sections/HighlightsSection";
import { GitHubActivitySection } from "./components/sections/GitHubActivitySection";
import { HackathonsSection } from "./components/sections/HackathonsSection";
import { AboutSection } from "./components/about/AboutSection";
import { HelloIntro, shouldPlayIntro } from "./components/intro/HelloIntro";
import { InsightsSection } from "./components/sections/InsightsSection";
import { ProjectsSection } from "./components/sections/ProjectsSection";
import { QuoteSection } from "./components/sections/QuoteSection";
import { SiteFooter } from "./components/sections/SiteFooter";
import { SkillsSection } from "./components/sections/SkillsSection";
import { ResumeDialog } from "./components/ResumeDialog";
import { usePageControls } from "./hooks/usePageControls";

export function App() {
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
  const [intro, setIntro] = useState(
    () =>
      !document.documentElement.classList.contains("home-return") &&
      shouldPlayIntro(),
  );
  const endIntro = useCallback(() => setIntro(false), []);

  return (
    <div className="portfolio-shell">
      <a className="skip-link" href="#experience">
        Skip to experience
      </a>
      <DockNav
        light={light}
        onToggleTheme={toggleTheme}
        onOpenCommands={openCommands}
        onOpenResume={openResume}
      />
      <main id="top" className="portfolio-column">
        <AboutSection
          onOpenResume={openResume}
          onSayHello={() => setIntro(true)}
        />
        <ExperienceTimeline />
        <ProjectsSection />
        <HackathonsSection />
        <GitHubActivitySection />
        <SkillsSection />
        <BlogSection />
        <HighlightsSection />
        <InsightsSection />
        <footer>
          <QuoteSection />
          <div className="footer-dots"></div>
        </footer>
      </main>
      <SiteFooter onOpenResume={openResume} />
      {intro && <HelloIntro onDone={endIntro} />}
      <CommandMenu
        open={commandsOpen}
        onClose={closeCommands}
        onToggleTheme={toggleTheme}
        onOpenResume={openResume}
      />
      <ResumeDialog open={resumeOpen} onClose={closeResume} />
    </div>
  );
}
