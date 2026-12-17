import { useState, type CSSProperties } from "react";
import { ArrowUpRight } from "lucide-react";
import { brandColours } from "../../data/brand-colours";
import { projects } from "../../data/portfolio";
import { projectDetails } from "../../data/project-details";
import { playSound } from "../../lib/sounds";
import { Icon } from "../ui/Icon";
import { SectionHeading } from "../ui/SectionHeading";
import { DetailsArrow } from "./ExperienceTimeline";
import { ProjectLogo, ProjectStatus, ProjectWindow } from "./ProjectWindow";
import "../../styles/experience-timeline.css";
import "../../styles/projects-showcase.css";

/**
 * Design 2, the hero: the lead project gets a large framed screenshot, its
 * name, status, headline and stack in colour, and a Visit key. The rest sit
 * beneath as compact rows, like a role in the career timeline. Everything
 * opens the same details window.
 */
export function ProjectsHero() {
  const [active, setActive] = useState<number | null>(null);
  const open = (index: number) => {
    playSound("click");
    setActive(index);
  };
  const [lead, ...rest] = projects;
  const leadDetail = projectDetails[lead.name];
  return (
    <section
      id="projects"
      className="portfolio-section projects-section pj-section"
    >
      <SectionHeading>what I&rsquo;ve built / projects.</SectionHeading>

      <article
        className="pj-hero"
        onClick={(event) => {
          if ((event.target as HTMLElement).closest("a")) return;
          open(0);
        }}
      >
        <div className="pj-hero-frame">
          <img
            src={lead.image}
            alt={`${lead.name} preview`}
            loading="lazy"
            decoding="async"
          />
        </div>
        <div className="pj-hero-meta">
          <ProjectLogo project={lead} size={46} />
          <div className="pj-hero-name">
            <h3>{lead.name}</h3>
            <ProjectStatus status={lead.status} />
          </div>
          <ul className="pj-hero-stack" aria-label="Built with">
            {leadDetail?.stack.map((tool) => (
              <li
                key={tool.name}
                title={tool.name}
                style={
                  brandColours[tool.icon]
                    ? ({ "--brand": brandColours[tool.icon] } as CSSProperties)
                    : undefined
                }
              >
                <Icon name={tool.icon} size={20} />
              </li>
            ))}
          </ul>
        </div>
        <p className="pj-hero-headline">{leadDetail?.headline}</p>
        <div className="pj-hero-actions">
          <a
            className="pj-visit pj-visit-solo"
            href={lead.url}
            target="_blank"
            rel="noreferrer"
            onClick={() => playSound("click")}
          >
            {lead.linkLabel ?? "Visit"}
            <ArrowUpRight size={15} strokeWidth={2.2} aria-hidden="true" />
          </a>
          <DetailsArrow />
        </div>
      </article>

      <ol className="xp pj-shelf pj-rest">
        {rest.map((project, i) => (
          <li
            key={project.name}
            className="xp-item"
            onClick={() => open(i + 1)}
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
