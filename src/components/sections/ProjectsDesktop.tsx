import type { CSSProperties } from "react";
import { ArrowUpRight } from "lucide-react";
import { brandColours } from "../../data/brand-colours";
import { projects } from "../../data/portfolio";
import { projectDetails } from "../../data/project-details";
import { playSound } from "../../lib/sounds";
import { Icon } from "../ui/Icon";
import { SectionHeading } from "../ui/SectionHeading";
import { GitHubCard } from "./GitHubCard";
import { ProjectStatus } from "./ProjectWindow";
import "../../styles/experience-timeline.css";
import "../../styles/projects-showcase.css";

/**
 * Design 4, the desktop: the projects as Mac windows in a two-column grid
 * across the full width of the column, with no backdrop. Each window
 * has the three traffic-light dots, which are only decoration, and a centred
 * grey title. Laid out like a production card: name and
 * status on one line, the description, then the stack on the left with the Visit
 * key on the right. They are fixed in place.
 */
export function ProjectsDesktop() {
  return (
    <section
      id="projects"
      className="portfolio-section projects-section pj-section"
    >
      <SectionHeading>what I&rsquo;ve built / projects.</SectionHeading>
      <div className="pj-desk">
        {projects.map((project) => {
          const detail = projectDetails[project.name];
          return (
            <article key={project.name} className="pj-mac">
              <div className="pj-mac-bar">
                <div className="pj-mac-lights" aria-hidden="true">
                  <i className="pj-light pj-light-red" />
                  <i className="pj-light pj-light-yellow" />
                  <i className="pj-light pj-light-green" />
                </div>
                <span className="pj-mac-title">{project.name}</span>
              </div>
              <div className="pj-mac-body">
                <div className="pj-mac-shot">
                  <img
                    src={project.image}
                    alt={`${project.name} preview`}
                    loading="lazy"
                    decoding="async"
                    draggable={false}
                  />
                </div>
                <div className="pj-mac-info">
                  <div className="pj-mac-line">
                    <h3>{project.name}</h3>
                    <ProjectStatus status={project.status} />
                  </div>
                  <p>{detail?.headline}</p>
                  <div className="pj-mac-foot">
                    <ul
                      className="pj-hero-stack pj-overlap"
                      aria-label="Built with"
                    >
                      {detail?.stack.map((tool, i) => (
                        <li
                          key={tool.name}
                          title={tool.name}
                          style={
                            {
                              "--i": i,
                              ...(brandColours[tool.icon]
                                ? { "--brand": brandColours[tool.icon] }
                                : {}),
                            } as CSSProperties
                          }
                        >
                          <Icon name={tool.icon} size={17} />
                        </li>
                      ))}
                    </ul>
                    <a
                      className="pj-visit pj-visit-solo"
                      href={project.url}
                      target="_blank"
                      rel="noreferrer"
                      onClick={() => playSound("click")}
                    >
                      {project.linkLabel ?? project.hoverLabel ?? "Visit"}
                      <ArrowUpRight
                        size={15}
                        strokeWidth={2.2}
                        aria-hidden="true"
                      />
                    </a>
                  </div>
                </div>
              </div>
            </article>
          );
        })}
        <GitHubCard mac />
      </div>
    </section>
  );
}
