import { useEffect, useRef } from "react";
import { ArrowUpRight, ChevronLeft, ChevronRight, X } from "lucide-react";
import { brandColours } from "../../data/brand-colours";
import { projectDetails } from "../../data/project-details";
import { projects } from "../../data/portfolio";
import { playSound } from "../../lib/sounds";
import { Icon } from "../ui/Icon";
import type { CSSProperties } from "react";
import "../../styles/experience-timeline.css";
import "../../styles/projects-showcase.css";

type Project = (typeof projects)[number];

/** The logo for a project in its silver bezel: its own image, or a monogram. */
export function ProjectLogo({
  project,
  size,
}: {
  project: Project;
  size: number;
}) {
  const detail = projectDetails[project.name];
  return (
    <span className="xp-logo pj-logo">
      {detail?.logo ? (
        <img
          src={detail.logo}
          alt=""
          width={size}
          height={size}
          loading="lazy"
        />
      ) : (
        <span
          className="pj-mark"
          style={{
            background: detail?.mark?.background ?? "#111",
            color: detail?.mark?.color ?? "#fff",
          }}
          aria-hidden="true"
        >
          {detail?.mark?.text ?? project.name.charAt(0).toLowerCase()}
        </span>
      )}
    </span>
  );
}

/** A project's status as a quiet pill: a coloured dot and a word. */
export function ProjectStatus({ status }: { status: string }) {
  return (
    <span
      className={`pj-status pj-status-${status.toLowerCase().replaceAll(" ", "-")}`}
    >
      <i aria-hidden="true" />
      {status}
    </span>
  );
}

/**
 * The details window for a project, the same spotlight as an experience's: the
 * screenshot across the top, the logo, name and status, a one-line headline,
 * four precise points, the stack in its own colours, and a Visit button.
 * Arrow keys (or the buttons) move between projects.
 */
export function ProjectWindow({
  index,
  onChange,
  onClose,
}: {
  index: number | null;
  onChange: (index: number) => void;
  onClose: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  // Keep showing the last project while the window animates out.
  const lastIndex = useRef(0);
  if (index !== null) lastIndex.current = index;
  useEffect(() => {
    const el = dialog.current;
    if (!el) return;
    if (index !== null && !el.open) el.showModal();
    if (index === null && el.open) el.close();
  }, [index]);

  const total = projects.length;
  const shown = index ?? lastIndex.current;
  const project = projects[shown];
  const detail = projectDetails[project.name];
  const go = (step: number) => {
    if (index === null) return;
    playSound("click");
    onChange((index + step + total) % total);
  };

  return (
    <dialog
      ref={dialog}
      className="xp-dialog pj-dialog"
      aria-label={`${project.name}, project details`}
      onClose={onClose}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
      onKeyDown={(event) => {
        if (event.key === "ArrowRight") go(1);
        if (event.key === "ArrowLeft") go(-1);
      }}
    >
      {detail && (
        <div className="xp-win pj-win" key={project.name}>
          <button
            type="button"
            className="xp-close"
            aria-label="Close"
            onClick={onClose}
          >
            <X size={18} strokeWidth={2.2} aria-hidden="true" />
          </button>
          <div className="pj-win-shot">
            <img src={project.image} alt={`${project.name} preview`} />
          </div>
          <header className="xp-win-head">
            <ProjectLogo project={project} size={58} />
            <div>
              <h3>{project.name}</h3>
              <ProjectStatus status={project.status} />
            </div>
          </header>
          <p className="xp-win-summary">{detail.headline}</p>
          <ol className="xp-win-points">
            {detail.points.map((point, i) => (
              <li key={point}>
                <span>{String(i + 1).padStart(2, "0")}</span>
                <span className="xp-win-text">{point}</span>
              </li>
            ))}
          </ol>
          <section className="xp-win-block">
            <h4>Stack</h4>
            <ul className="xp-stack">
              {detail.stack.map((tool) => (
                <li
                  key={tool.name}
                  style={
                    brandColours[tool.icon]
                      ? ({
                          "--brand": brandColours[tool.icon],
                        } as CSSProperties)
                      : undefined
                  }
                >
                  <Icon name={tool.icon} />
                  <span>{tool.name}</span>
                </li>
              ))}
            </ul>
          </section>
          <footer className="xp-win-foot">
            <span>
              {shown + 1} of {total}
            </span>
            <div className="pj-win-actions">
              <a
                className="pj-visit"
                href={project.url}
                target="_blank"
                rel="noreferrer"
                onClick={() => playSound("click")}
              >
                {project.linkLabel ?? project.hoverLabel ?? "Visit"}
                <ArrowUpRight size={15} strokeWidth={2.2} aria-hidden="true" />
              </a>
              <button
                type="button"
                aria-label="Previous project"
                onClick={() => go(-1)}
              >
                <ChevronLeft size={17} strokeWidth={2.2} aria-hidden="true" />
              </button>
              <button
                type="button"
                aria-label="Next project"
                onClick={() => go(1)}
              >
                <ChevronRight size={17} strokeWidth={2.2} aria-hidden="true" />
              </button>
            </div>
          </footer>
        </div>
      )}
    </dialog>
  );
}
