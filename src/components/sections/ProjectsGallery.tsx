import { useState, type CSSProperties } from "react";
import { ArrowUpRight, ChevronLeft, ChevronRight } from "lucide-react";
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
 * Design 3, the gallery: one project at a time, large, in the silver bezel.
 * Previous and next (or the arrow keys) slide to the next screenshot; dots show
 * where you are. The text beneath changes with it, and the arrow or a click on
 * the screenshot opens the details window.
 */
export function ProjectsGallery() {
  const [current, setCurrent] = useState(0);
  const [active, setActive] = useState<number | null>(null);
  const total = projects.length;
  const project = projects[current];
  const detail = projectDetails[project.name];
  const move = (to: number) => {
    playSound("click");
    setCurrent((to + total) % total);
  };

  return (
    <section
      id="projects"
      className="portfolio-section projects-section pj-section"
    >
      <SectionHeading>what I&rsquo;ve built / projects.</SectionHeading>
      <div
        className="pj-gallery"
        role="group"
        aria-roledescription="carousel"
        aria-label="Projects"
        tabIndex={0}
        onKeyDown={(event) => {
          if (event.key === "ArrowRight") move(current + 1);
          if (event.key === "ArrowLeft") move(current - 1);
        }}
      >
        <div className="pj-hero-frame pj-gal-frame">
          <button
            type="button"
            className="pj-gal-stage"
            aria-label={`Open ${project.name} details`}
            onClick={() => {
              playSound("click");
              setActive(current);
            }}
          >
            {projects.map((item, index) => (
              <img
                key={item.name}
                src={item.image}
                alt=""
                data-pos={
                  index === current
                    ? "now"
                    : (index - current + total) % total === 1
                      ? "next"
                      : "prev"
                }
                loading="lazy"
                decoding="async"
              />
            ))}
          </button>
        </div>

        <div className="pj-gal-bar">
          <div
            className="pj-gal-dots"
            role="tablist"
            aria-label="Choose a project"
          >
            {projects.map((item, index) => (
              <button
                key={item.name}
                type="button"
                role="tab"
                aria-selected={index === current}
                aria-label={item.name}
                onClick={() => move(index)}
              />
            ))}
          </div>
          <div className="pj-gal-nav">
            <span>
              {current + 1} of {total}
            </span>
            <button
              type="button"
              aria-label="Previous project"
              onClick={() => move(current - 1)}
            >
              <ChevronLeft size={17} strokeWidth={2.2} aria-hidden="true" />
            </button>
            <button
              type="button"
              aria-label="Next project"
              onClick={() => move(current + 1)}
            >
              <ChevronRight size={17} strokeWidth={2.2} aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className="pj-gal-copy" key={project.name} aria-live="polite">
          <div className="pj-hero-meta">
            <ProjectLogo project={project} size={46} />
            <div className="pj-hero-name">
              <h3>{project.name}</h3>
              <ProjectStatus status={project.status} />
            </div>
            <ul className="pj-hero-stack" aria-label="Built with">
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
                  <Icon name={tool.icon} size={20} />
                </li>
              ))}
            </ul>
          </div>
          <p className="pj-hero-headline">{detail?.headline}</p>
          <div className="pj-hero-actions">
            <a
              className="pj-visit pj-visit-solo"
              href={project.url}
              target="_blank"
              rel="noreferrer"
              onClick={() => playSound("click")}
            >
              {project.linkLabel ?? project.hoverLabel ?? "Visit"}
              <ArrowUpRight size={15} strokeWidth={2.2} aria-hidden="true" />
            </a>
            <span
              onClick={() => {
                playSound("click");
                setActive(current);
              }}
            >
              <DetailsArrow />
            </span>
          </div>
        </div>
      </div>
      <ProjectWindow
        index={active}
        onChange={setActive}
        onClose={() => setActive(null)}
      />
    </section>
  );
}
