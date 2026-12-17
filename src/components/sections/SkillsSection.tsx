import { skills } from "../../data/skills";
import { sectionIntros } from "../../data/portfolio";
import { useMediaQuery } from "../../hooks/useMediaQuery";
import { SkillGrid } from "../ui/SkillGrid";
import { SectionHeading } from "../ui/SectionHeading";
import { SkillsMarquee } from "./SkillsDesigns";

export function SkillsSection() {
  const desktop = useMediaQuery("(min-width: 768px)");
  return (
    <section id="skills" className="portfolio-section skills-section">
      <SectionHeading intro={sectionIntros.skills}>
        {desktop ? "what I work with / skills." : "Skills & Technologies"}
      </SectionHeading>
      {desktop ? <SkillsMarquee /> : <SkillGrid skills={skills} />}
    </section>
  );
}
