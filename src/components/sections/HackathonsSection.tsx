import { useState } from "react";
import { hackathons } from "../../data/hackathons";
import { sectionIntros } from "../../data/portfolio";
import { useMediaQuery } from "../../hooks/useMediaQuery";
import { useRootData } from "../../hooks/useRootData";
import { SectionHeading } from "../ui/SectionHeading";
import { ViewAllLink } from "../ui/ViewAllLink";
import { HackathonHosts } from "./HackathonHosts";
import { HackathonWindow } from "./HackathonWindow";
import { customDesigns } from "./hackathon-registry";

const featuredHackathons = hackathons.slice(0, 3);

export function HackathonsSection({ archive = false }: { archive?: boolean }) {
  const EntryHeading = archive ? "h2" : "h3";
  // On desktop the title is in the same voice as the other sections, and the
  // events are a bento; phones keep the plain list.
  const desktop = useMediaQuery("(min-width: 768px)");
  const design = useRootData("hackathons");
  const Bento = desktop
    ? (customDesigns[design ?? ""] ?? customDesigns.cells)
    : undefined;
  const [windowIndex, setWindowIndex] = useState<number | null>(null);

  return (
    <section id="hackathons" className="portfolio-section hackathons-section">
      {!archive && (
        <SectionHeading intro={sectionIntros.hackathons}>
          {desktop ? "where I\u2019ve hacked / hackathons." : "Hackathons"}
        </SectionHeading>
      )}
      {!archive && <HackathonHosts />}
      {Bento ? (
        <Bento onOpen={setWindowIndex} />
      ) : (
        <div className="hackathon-list">
          {(archive ? hackathons : featuredHackathons).map((event) => (
            <EntryHeading className="hackathon-entry" key={event.name}>
              <button
                type="button"
                className="hackathon-open"
                aria-haspopup="dialog"
                onClick={() => setWindowIndex(hackathons.indexOf(event))}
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
      {!archive && <ViewAllLink href="/hackathons/" external={false} />}
      <HackathonWindow
        index={windowIndex}
        onChange={setWindowIndex}
        onClose={() => setWindowIndex(null)}
      />
    </section>
  );
}
