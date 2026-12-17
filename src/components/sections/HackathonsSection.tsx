import { useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { ArrowUpRight, ChevronsUpDown, X } from "lucide-react";
import { hackathons } from "../../data/hackathons";
import { sectionIntros } from "../../data/portfolio";
import { useMediaQuery } from "../../hooks/useMediaQuery";
import { SectionHeading } from "../ui/SectionHeading";
import { HackathonHosts } from "./HackathonHosts";
import { useRootData } from "../../hooks/useRootData";
import { customDesigns } from "./hackathon-registry";
import { HackathonTickets } from "./HackathonTickets";
import { HackathonWindow } from "./HackathonWindow";
import { showcaseTechIcons } from "./hackathon-shared";
import "../../styles/hackathon-reel.css";
import { SkillGrid } from "../ui/SkillGrid";
import { ViewAllLink } from "../ui/ViewAllLink";

type Hackathon = (typeof hackathons)[number];

const featuredHackathons = hackathons.slice(0, 3);

function HackathonLinks({ event }: { event: Hackathon }) {
  const links = [
    { label: "GitHub", url: event.githubUrl },
    { label: "Demo", url: event.demoUrl },
    {
      label: "LinkedIn",
      url: event.showcase.linkedinPreview ? undefined : event.linkedinUrl,
    },
  ];
  return (
    <div className="hackathon-links">
      {links.map(
        ({ label, url }) =>
          url && (
            <a href={url} key={label} target="_blank" rel="noreferrer">
              {label} <ArrowUpRight size={12} aria-hidden="true" />
            </a>
          ),
      )}
    </div>
  );
}

function HackathonShowcase({ event }: { event: Hackathon }) {
  const { images, linkedinPreview, rationale } = event.showcase;

  const gallery = (
    <div
      className="hackathon-showcase-media"
      data-single={images.length === 1 || undefined}
    >
      {images.map(({ file, alt, width, height, crop, expandable }) => {
        const src = `/images/hackathons/${file}`;
        const photo = (
          <img
            src={src}
            alt={alt}
            width={width}
            height={height}
            loading="lazy"
            decoding="async"
            tabIndex={expandable ? undefined : 0}
          />
        );

        return (
          <figure
            className="hackathon-showcase-photo"
            key={file}
            data-crop={crop}
            data-portrait={height > width || undefined}
          >
            {expandable ? (
              <a
                href={src}
                target="_blank"
                rel="noreferrer"
                aria-label={`Open full-size image: ${alt}`}
              >
                {photo}
              </a>
            ) : (
              photo
            )}
          </figure>
        );
      })}
    </div>
  );

  return (
    <div className="hackathon-showcase-details">
      {linkedinPreview && event.linkedinUrl ? (
        <article
          className="hackathon-linkedin-preview"
          aria-label="LinkedIn preview"
        >
          <header>
            <strong>{linkedinPreview.author}</strong>
            <a href={event.linkedinUrl} target="_blank" rel="noreferrer">
              LinkedIn
              <ArrowUpRight size={12} aria-hidden="true" />
            </a>
          </header>
          <p>{linkedinPreview.summary}</p>
          {gallery}
        </article>
      ) : (
        gallery
      )}
      <div className="hackathon-showcase-overview">
        <div>
          <h4>What we built · {event.project}</h4>
          <p>{event.solution}</p>
        </div>
        <div>
          <h4>Why {event.project}</h4>
          <p>{rationale}</p>
        </div>
      </div>
      <div className="hackathon-showcase-work">
        <h4>What I built</h4>
        <p className="hackathon-showcase-role">My role · {event.role}</p>
        <ul>
          {event.whatIBuilt.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </div>
      <SkillGrid
        skills={event.tech.map((name) => [name, showcaseTechIcons[name]])}
        className="hackathon-showcase-stack"
        label="Technologies"
      />
      <HackathonLinks event={event} />
    </div>
  );
}

export function HackathonsSection({ archive = false }: { archive?: boolean }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [selected, setSelected] = useState<Hackathon | null>(null);
  const EntryHeading = archive ? "h2" : "h3";
  // On desktop the title is in the same voice as the other sections.
  const desktop = useMediaQuery("(min-width: 768px)");
  // On desktop the home page shows three rows at a time in a reel that scrolls
  // through all of them.
  const desk = !archive && desktop;
  // The design under review in the design lab (desktop home only).
  const design = useRootData("hackathons");
  const reel =
    desk &&
    (design === "current" || design === "tickets" || design === "retro");
  const tickets = reel && (design === "tickets" || design === "retro");
  // Designs that replace the reel altogether.
  const Custom = desk ? customDesigns[design ?? ""] : undefined;
  const [windowIndex, setWindowIndex] = useState<number | null>(null);
  const reelRef = useRef<HTMLDivElement>(null);

  // The reel never traps the page. When it is already at its last row and the
  // wheel is still moving down (or at its first row and moving up), the wheel
  // goes to the page instead, in the same gesture, so the scroll carries on
  // through the site as usual.
  useEffect(() => {
    const el = reelRef.current;
    if (!reel || !el) return;
    const onWheel = (event: WheelEvent) => {
      if (event.ctrlKey || Math.abs(event.deltaY) < Math.abs(event.deltaX)) {
        return;
      }
      const atStart = el.scrollTop <= 0;
      const atEnd = el.scrollTop >= el.scrollHeight - el.clientHeight - 1;
      if ((event.deltaY < 0 && atStart) || (event.deltaY > 0 && atEnd)) {
        event.preventDefault();
        window.scrollBy({ top: event.deltaY });
      }
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, [reel]);

  // The first time the reel comes into view it gives a small nudge down and
  // back, so it is clear it moves. Skipped for reduced motion.
  useEffect(() => {
    const el = reelRef.current;
    if (!reel || !el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let timer = 0;
    const watcher = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        watcher.disconnect();
        timer = window.setTimeout(() => {
          if (el.scrollTop > 0) return;
          el.style.scrollSnapType = "none";
          el.scrollTo({ top: 26, behavior: "smooth" });
          timer = window.setTimeout(() => {
            el.scrollTo({ top: 0, behavior: "smooth" });
            timer = window.setTimeout(() => {
              el.style.scrollSnapType = "";
            }, 500);
          }, 650);
        }, 500);
      },
      { threshold: 0.9 },
    );
    watcher.observe(el);
    return () => {
      watcher.disconnect();
      window.clearTimeout(timer);
    };
  }, [reel]);

  function openDetails(event: Hackathon) {
    if (!dialog.current || dialog.current.open) return;
    flushSync(() => setSelected(event));
    dialog.current.scrollTop = 0;
    dialog.current.showModal();
  }

  return (
    <section id="hackathons" className="portfolio-section hackathons-section">
      {!archive && (
        <SectionHeading intro={sectionIntros.hackathons}>
          {desktop ? "where I\u2019ve hacked / hackathons." : "Hackathons"}
        </SectionHeading>
      )}
      {!archive && <HackathonHosts />}
      {Custom && <Custom onOpen={setWindowIndex} />}
      {!Custom && (
        <div
          ref={reelRef}
          className={reel ? "hackathon-reel" : undefined}
          {...(reel
            ? {
                tabIndex: 0,
                role: "group",
                "aria-label": `Hackathons, ${hackathons.length} in all. Scroll to see more.`,
              }
            : {})}
        >
          {tickets ? (
            <HackathonTickets
              onOpen={setWindowIndex}
              retro={design === "retro"}
            />
          ) : (
            <div className="hackathon-list">
              {(archive
                ? hackathons
                : reel
                  ? hackathons
                  : featuredHackathons
              ).map((event) => (
                <EntryHeading className="hackathon-entry" key={event.name}>
                  <button
                    type="button"
                    className="hackathon-open"
                    aria-haspopup="dialog"
                    onClick={() => openDetails(event)}
                  >
                    <span className="hackathon-name">{event.name}</span>
                    {event.badge && (
                      <span
                        className="tag hackathon-badge"
                        data-placement={event.badge}
                      >
                        {event.badge}
                      </span>
                    )}
                  </button>
                </EntryHeading>
              ))}
            </div>
          )}
        </div>
      )}
      {reel && (
        <p className="hackathon-reel-hint" aria-hidden="true">
          <ChevronsUpDown size={13} strokeWidth={2.2} />
          Scroll · {hackathons.length} hackathons
        </p>
      )}
      {!archive && <ViewAllLink href="/hackathons/" external={false} />}
      {(tickets || Custom) && (
        <HackathonWindow
          index={windowIndex}
          onChange={setWindowIndex}
          onClose={() => setWindowIndex(null)}
        />
      )}
      <dialog
        ref={dialog}
        className="hackathon-dialog"
        aria-labelledby="hackathon-dialog-title"
      >
        {selected && (
          <>
            <header>
              <div>
                <h3 id="hackathon-dialog-title">
                  {selected.showcase.title ?? selected.name}
                </h3>
                <p className="hackathon-showcase-location">
                  {selected.location}
                  {(selected.placement ?? selected.badge) && (
                    <span> · {selected.placement ?? selected.badge}</span>
                  )}
                </p>
              </div>
              <form method="dialog">
                <button
                  type="submit"
                  aria-label="Close hackathon details"
                  autoFocus
                >
                  <X size={16} aria-hidden="true" />
                </button>
              </form>
            </header>
            <HackathonShowcase event={selected} />
          </>
        )}
      </dialog>
    </section>
  );
}
