import { SectionHeading } from "../ui/SectionHeading";
import { SkillsMarquee } from "./SkillsMarquee";

export function SkillsSection() {
  return (
    <section id="skills" className="portfolio-section skills-section">
      <SectionHeading>what I work with / skills.</SectionHeading>
      <SkillsMarquee />
    </section>
  );
}
