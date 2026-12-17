import { projects, sectionIntros } from "../../data/portfolio";
import { useMediaQuery } from "../../hooks/useMediaQuery";
import { useRootData } from "../../hooks/useRootData";
import { ProjectsDesktop } from "./ProjectsDesktop";
import { ProjectsGallery } from "./ProjectsGallery";
import { ProjectsHero } from "./ProjectsHero";
import { ProjectsShelf } from "./ProjectsShelf";
import { Icon } from "../ui/Icon";
import { SectionHeading } from "../ui/SectionHeading";
import { ViewAllLink } from "../ui/ViewAllLink";

const technologyLabels: Record<string, string> = {
  next: "Next.js",
  typescript: "TypeScript",
  python: "Python",
  gemini: "Gemini",
  tailwind: "Tailwind CSS",
  fastapi: "FastAPI",
  postgresql: "PostgreSQL",
  sqlalchemy: "SQLAlchemy",
  pydantic: "Pydantic",
  razorpay: "Razorpay API",
};

export function ProjectsSection({ archive = false }: { archive?: boolean }) {
  // The design lab picks the Projects design on the desktop home page; the
  // archive page and phones keep the cards.
  const design = useRootData("projects");
  const desktop = useMediaQuery("(min-width: 768px)");
  if (!archive && desktop && design === "shelf") return <ProjectsShelf />;
  if (!archive && desktop && design === "hero") return <ProjectsHero />;
  if (!archive && desktop && design === "gallery") return <ProjectsGallery />;
  if (!archive && desktop && design === "desktop") return <ProjectsDesktop />;
  return (
    <section id="projects" className="portfolio-section projects-section">
      {!archive && (
        <SectionHeading intro={sectionIntros.projects}>Projects</SectionHeading>
      )}
      <div className="projects-grid">
        {projects.map((project) => (
          <article className="project-card" key={project.name}>
            <a
              href={project.url}
              target="_blank"
              rel="noreferrer"
              className="project-preview"
              aria-label={project.hoverLabel ?? `Open ${project.name}`}
            >
              {project.directLink && (
                <span className="project-direct-link" aria-hidden="true">
                  <Icon name="arrow-up-right" size={16} />
                </span>
              )}
              <img
                className="project-hover-image"
                src={project.hoverImage}
                alt=""
                loading="lazy"
                decoding="async"
              />
              <div className="project-screen">
                <img
                  src={project.image}
                  alt={`${project.name} preview`}
                  loading="lazy"
                  decoding="async"
                />
              </div>
              <span className="project-hover-label">
                {project.hoverLabel ?? "Explore project"}{" "}
                <Icon name="arrow-up-right" />
              </span>
            </a>
            <div className="project-copy">
              <div className="project-title">
                <h3>{project.name}</h3>
                <span
                  className={`status status-${project.status.toLowerCase().replaceAll(" ", "-")}`}
                >
                  <i />
                  {project.status}
                </span>
              </div>
              <p>{project.description}</p>
              <div className="project-footer">
                <div className="technology-icons" aria-label="Technologies">
                  {project.technologies.map((technology) => (
                    <span
                      key={technology}
                      title={technologyLabels[technology]}
                      role="img"
                      aria-label={technologyLabels[technology]}
                    >
                      <Icon name={technology} />
                    </span>
                  ))}
                </div>
                <a href={project.url} target="_blank" rel="noreferrer">
                  {project.linkLabel ?? project.hoverLabel ?? "View Project"}{" "}
                  <Icon name="arrow-up-right" size={12} />
                </a>
              </div>
            </div>
          </article>
        ))}
      </div>
      {!archive && (
        <ViewAllLink
          href="/projects/"
          external={false}
          arrow="arrow-up-right"
        />
      )}
    </section>
  );
}
