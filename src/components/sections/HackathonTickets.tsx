import { hackathons } from "../../data/hackathons";
import { playSound } from "../../lib/sounds";
import { HostMark, metaFor } from "./hackathon-shared";

const stampText = {
  win: "Winner",
  "runner-up": "Runner-up",
  top: "Top 1%",
  finalist: "Finalist",
  built: "Built",
} as const;

/**
 * Design 1: each hackathon as a boarding pass. The host's mark sits on the
 * left, the event and its project in the middle, and past a perforated tear
 * line the result stamp. Rows go inside the same scrolling reel.
 */
export function HackathonTickets({
  onOpen,
  retro = false,
}: {
  onOpen: (index: number) => void;
  retro?: boolean;
}) {
  return (
    <div className="hackathon-list hk-tickets" data-retro={retro || undefined}>
      {hackathons.map((event, index) => {
        const meta = metaFor(event);
        const kind = meta?.kind ?? "built";
        const where = [meta?.city || event.location, meta?.when]
          .filter(Boolean)
          .join(" · ");
        return (
          <h3 className="hackathon-entry hk-row" key={event.name}>
            <button
              type="button"
              className="hk-ticket"
              aria-haspopup="dialog"
              onClick={() => {
                playSound("click");
                onOpen(index);
              }}
            >
              <span className="hk-mark hk-ticket-mark">
                <HostMark event={event} height={24} />
              </span>
              <span className="hk-ticket-body">
                <span className="hk-ticket-name">{event.name}</span>
                <span className="hk-ticket-sub">
                  {event.project}
                  {where && <i> · {where}</i>}
                </span>
              </span>
              <span className="hk-ticket-stub" data-kind={kind}>
                <span className="hk-stamp">{stampText[kind]}</span>
              </span>
            </button>
          </h3>
        );
      })}
    </div>
  );
}
