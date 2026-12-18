import { SectionHeading } from "../ui/SectionHeading";
import { SkillsMarquee } from "./SkillsDesigns";

export function SkillsSection() {
  return (
    <section id="skills" className="portfolio-section skills-section">
      <SectionHeading>what I work with / skills.</SectionHeading>
      <SkillsMarquee />
    </section>
  );
}
