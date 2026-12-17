import { useEffect, useRef } from "react";
import {
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Code,
  Link2,
  X,
} from "lucide-react";
import { hackathons } from "../../data/hackathons";
import { brandColours } from "../../data/brand-colours";
import { playSound } from "../../lib/sounds";
import { Icon } from "../ui/Icon";
import { HostMarks, metaFor, showcaseTechIcons } from "./hackathon-shared";
import "../../styles/experience-timeline.css";
import "../../styles/hackathon-designs.css";

/**
 * The details window for a hackathon, the same spotlight as an experience's or
 * a project's: the host's mark, the event and the project, the result in one
 * line, the points on what was built, the stack, and links to the code and the
 * post. Arrow keys (or the buttons) move between events.
 */
export function HackathonWindow({
  index,
  onChange,
  onClose,
}: {
  index: number | null;
  onChange: (index: number) => void;
  onClose: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  // Keep showing the last event while the window animates out.
  const lastIndex = useRef(0);
  if (index !== null) lastIndex.current = index;
  useEffect(() => {
    const el = dialog.current;
    if (!el) return;
    if (index !== null && !el.open) el.showModal();
    if (index === null && el.open) el.close();
  }, [index]);

  const total = hackathons.length;
  const shown = index ?? lastIndex.current;
  const event = hackathons[shown];
  const meta = metaFor(event);
  const go = (step: number) => {
    if (index === null) return;
    playSound("click");
    onChange((index + step + total) % total);
  };

  return (
    <dialog
      ref={dialog}
      className="xp-dialog hk-dialog"
      aria-label={`${event.name}, details`}
      onClose={onClose}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      onKeyDown={(e) => {
        if (e.key === "ArrowRight") go(1);
        if (e.key === "ArrowLeft") go(-1);
      }}
    >
      <div className="xp-win" key={event.name}>
        <button
          type="button"
          className="xp-close"
          aria-label="Close"
          onClick={onClose}
        >
          <X size={18} strokeWidth={2.2} aria-hidden="true" />
        </button>
        <header className="xp-win-head">
          <span className="hk-mark hk-mark-lg">
            <HostMarks event={event} height={28} />
          </span>
          <div>
            <h3>{event.showcase.title ?? event.name}</h3>
            <p>{event.project}</p>
            <p className="xp-win-meta">
              {[meta?.city || event.location, meta?.when]
                .filter(Boolean)
                .join(" · ")}
            </p>
          </div>
        </header>
        <p className="xp-win-summary">
          {meta?.result ?? event.placement ?? event.solution}
        </p>
        <ol className="xp-win-points">
          {event.whatIBuilt.slice(0, 4).map((point, i) => (
            <li key={point}>
              <span>{String(i + 1).padStart(2, "0")}</span>
              <span className="xp-win-text">{point}</span>
            </li>
          ))}
        </ol>
        <section className="xp-win-block">
          <h4>Stack</h4>
          <ul className="xp-stack">
            {event.tech.map((name) => {
              const icon = showcaseTechIcons[name];
              return (
                <li
                  key={name}
                  style={
                    icon && brandColours[icon]
                      ? ({
                          "--brand": brandColours[icon],
                        } as React.CSSProperties)
                      : undefined
                  }
                >
                  {icon && <Icon name={icon} />}
                  <span>{name}</span>
                </li>
              );
            })}
          </ul>
        </section>
        <footer className="xp-win-foot">
          <span>
            {shown + 1} of {total}
          </span>
          <div className="pj-win-actions">
            {event.githubUrl && (
              <a
                className="hk-link"
                href={event.githubUrl}
                target="_blank"
                rel="noreferrer"
                onClick={() => playSound("click")}
              >
                <Code size={14} strokeWidth={2.1} aria-hidden="true" />
                Code
              </a>
            )}
            {(event.linkedinUrl || event.demoUrl) && (
              <a
                className="pj-visit"
                href={event.demoUrl ?? event.linkedinUrl}
                target="_blank"
                rel="noreferrer"
                onClick={() => playSound("click")}
              >
                {event.demoUrl ? (
                  "Demo"
                ) : (
                  <>
                    <Link2 size={14} strokeWidth={2.1} aria-hidden="true" />
                    Post
                  </>
                )}
                <ArrowUpRight size={15} strokeWidth={2.2} aria-hidden="true" />
              </a>
            )}
            <button
              type="button"
              aria-label="Previous hackathon"
              onClick={() => go(-1)}
            >
              <ChevronLeft size={17} strokeWidth={2.2} aria-hidden="true" />
            </button>
            <button
              type="button"
              aria-label="Next hackathon"
              onClick={() => go(1)}
            >
              <ChevronRight size={17} strokeWidth={2.2} aria-hidden="true" />
            </button>
          </div>
        </footer>
      </div>
    </dialog>
  );
}
