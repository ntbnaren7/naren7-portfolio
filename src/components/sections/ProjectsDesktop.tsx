import { useState, type CSSProperties } from "react";
import { ArrowUpRight } from "lucide-react";
import { brandColours } from "../../data/brand-colours";
import { projects } from "../../data/portfolio";
import { projectDetails } from "../../data/project-details";
import { playSound } from "../../lib/sounds";
import { Icon } from "../ui/Icon";
import { SectionHeading } from "../ui/SectionHeading";
import { ProjectStatus, ProjectWindow } from "./ProjectWindow";
import "../../styles/experience-timeline.css";
import "../../styles/projects-showcase.css";

/**
 * Design 4, the desktop: the projects as Mac windows in a two-column grid
 * on a pearlescent silver sky inside a dark screen frame. Each window
 * has the three traffic-light buttons and a centred grey title; red and yellow
 * roll it up to its title bar, green opens its full details. Laid out like a production card: name and
 * status on one line, the description, then the stack on the left with the Visit
 * key on the right. They are fixed in place.
 */
export function ProjectsDesktop() {
  const [active, setActive] = useState<number | null>(null);
  const [rolled, setRolled] = useState<Record<string, boolean>>({});

  const roll = (name: string) => {
    playSound("click");
    setRolled((c) => ({ ...c, [name]: !c[name] }));
  };
  return (
    <section
      id="projects"
      className="portfolio-section projects-section pj-section"
    >
      <SectionHeading>what I&rsquo;ve built / projects.</SectionHeading>
      <div className="pj-desk">
        <img
          className="pj-wall"
          src="/images/projects/desk-sky.webp"
          alt=""
          width={1254}
          height={1254}
          loading="lazy"
          decoding="async"
          aria-hidden="true"
        />
        {projects.map((project, index) => {
          const detail = projectDetails[project.name];
          const isRolled = Boolean(rolled[project.name]);
          return (
            <article
              key={project.name}
              className="pj-mac"
              data-rolled={isRolled || undefined}
            >
              <div
                className="pj-mac-bar"
                onDoubleClick={() => roll(project.name)}
              >
                <div className="pj-mac-lights">
                  <button
                    type="button"
                    className="pj-light pj-light-red"
                    aria-label={
                      isRolled
                        ? `Unroll ${project.name}`
                        : `Roll up ${project.name}`
                    }
                    onClick={() => roll(project.name)}
                  >
                    <svg viewBox="0 0 10 10" aria-hidden="true">
                      <path d="M2.8 2.8 7.2 7.2M7.2 2.8 2.8 7.2" />
                    </svg>
                  </button>
                  <button
                    type="button"
                    className="pj-light pj-light-yellow"
                    aria-label={
                      isRolled
                        ? `Unroll ${project.name}`
                        : `Roll up ${project.name}`
                    }
                    onClick={() => roll(project.name)}
                  >
                    <svg viewBox="0 0 10 10" aria-hidden="true">
                      <path d="M2.5 5h5" />
                    </svg>
                  </button>
                  <button
                    type="button"
                    className="pj-light pj-light-green"
                    aria-label={`Open ${project.name} details`}
                    onClick={() => {
                      playSound("click");
                      setActive(index);
                    }}
                  >
                    <svg viewBox="0 0 10 10" aria-hidden="true">
                      <path d="M5 2.4v5.2M2.4 5h5.2" />
                    </svg>
                  </button>
                </div>
                <span className="pj-mac-title">{project.name}</span>
              </div>
              {!isRolled && (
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
                        {detail?.stack.map((tool) => (
                          <li
                            key={tool.name}
                            title={tool.name}
                            style={
                              brandColours[tool.icon]
                                ? ({
                                    "--brand": brandColours[tool.icon],
                                  } as CSSProperties)
                                : undefined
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
              )}
            </article>
          );
        })}
      </div>
      <ProjectWindow
        index={active}
        onChange={setActive}
        onClose={() => setActive(null)}
      />
    </section>
  );
}
