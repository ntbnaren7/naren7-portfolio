import { useState } from "react";
import { projects } from "../../data/portfolio";
import { projectDetails } from "../../data/project-details";
import { playSound } from "../../lib/sounds";
import { SectionHeading } from "../ui/SectionHeading";
import { DetailsArrow } from "./ExperienceTimeline";
import { ProjectLogo, ProjectStatus, ProjectWindow } from "./ProjectWindow";
import "../../styles/experience-timeline.css";
import "../../styles/projects-showcase.css";

/**
 * Design 1, the products shelf: each project is one row laid out like a role in
 * the career timeline (its logo in the silver bezel, the name, a one-line
 * headline and the arrow), and the whole row opens the details window.
 */
export function ProjectsShelf() {
  const [active, setActive] = useState<number | null>(null);
  return (
    <section
      id="projects"
      className="portfolio-section projects-section pj-section"
    >
      <SectionHeading>what I&rsquo;ve built / projects.</SectionHeading>
      <ol className="xp pj-shelf">
        {projects.map((project, index) => (
          <li
            key={project.name}
            className="xp-item"
            onClick={() => {
              playSound("click");
              setActive(index);
            }}
          >
            <ProjectLogo project={project} size={46} />
            <div className="xp-body">
              <header className="xp-head">
                <div>
                  <h3>{project.name}</h3>
                </div>
                <ProjectStatus status={project.status} />
              </header>
              <div className="xp-lead">
                <p className="xp-headline">
                  {projectDetails[project.name]?.headline}
                </p>
                <DetailsArrow />
              </div>
            </div>
          </li>
        ))}
      </ol>
      <ProjectWindow
        index={active}
        onChange={setActive}
        onClose={() => setActive(null)}
      />
    </section>
  );
}
