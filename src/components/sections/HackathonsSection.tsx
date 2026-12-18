import { useState } from "react";
import { SectionHeading } from "../ui/SectionHeading";
import { ViewAllLink } from "../ui/ViewAllLink";
import { HackathonHosts } from "./HackathonHosts";
import { HackathonWindow } from "./HackathonWindow";
import { HackathonBento } from "./HackathonBento";

export function HackathonsSection({ archive = false }: { archive?: boolean }) {
  const [windowIndex, setWindowIndex] = useState<number | null>(null);

  return (
    <section
      id="hackathons"
      className={`portfolio-section hackathons-section${archive ? " hackathons-archive" : ""}`}
    >
      {!archive && (
        <SectionHeading>where I’ve hacked / hackathons.</SectionHeading>
      )}
      {!archive && <HackathonHosts />}
      <HackathonBento onOpen={setWindowIndex} />
      {!archive && <ViewAllLink href="/hackathons/" external={false} />}
      <HackathonWindow
        index={windowIndex}
        onChange={setWindowIndex}
        onClose={() => setWindowIndex(null)}
      />
    </section>
  );
}
