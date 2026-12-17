import { hackathons } from "../../data/hackathons";
import { playSound } from "../../lib/sounds";
import {
  HostMarks,
  hostFor,
  kindLabel,
  metaFor,
  whereOf,
} from "./hackathon-shared";

const rankLabel: Partial<Record<keyof typeof kindLabel, string>> = {
  win: "#1",
  "runner-up": "#2",
};

/**
 * The Hackathons design: a bento grid of the company hackathons, the latest as
 * the large tile with what was built, and the college events that placed as a
 * row of three tiles beneath it. With `rank`, a win reads "#1" and a runner-up
 * "#2" instead of "Winner" and "Runner-up".
 */
export function HackathonBento({
  onOpen,
  rank = false,
}: {
  onOpen: (index: number) => void;
  rank?: boolean;
}) {
  const [first, ...rest] = hackathons;
  const open = (index: number) => {
    playSound("click");
    onOpen(index);
  };
  const tile = (event: (typeof hackathons)[number], index: number) => {
    const meta = metaFor(event);
    const kind = meta?.kind ?? "built";
    return (
      <button
        type="button"
        key={event.name}
        className="hk-tile"
        aria-haspopup="dialog"
        onClick={() => open(index)}
      >
        <span className="hk-tile-top">
          {hostFor(event)?.logo ? (
            <span
              className={`hk-mark hk-tile-mark hk-tile-marks${meta?.partner ? "" : " hk-solo"}`}
            >
              <HostMarks event={event} height={meta?.markHeight ?? 22} />
            </span>
          ) : (
            <span className="hk-tile-venue">{meta?.venue}</span>
          )}
          {kind !== "built" && (
            <span
              className="hk-tile-chip"
              data-kind={kind}
              aria-label={kindLabel[kind]}
            >
              {(rank && rankLabel[kind]) || kindLabel[kind]}
            </span>
          )}
        </span>
        <strong>{event.name}</strong>
        <span className="hk-tile-note">{event.project}</span>
      </button>
    );
  };
  const companies = rest
    .map((event, i) => ({ event, index: i + 1 }))
    .filter(({ event }) => hostFor(event)?.logo);
  const colleges = hackathons
    .map((event, index) => ({ event, index }))
    .filter(({ event }) => !hostFor(event)?.logo);
  return (
    <>
      <div className="hk-bento">
        <button
          type="button"
          className="hk-tile hk-tile-big"
          aria-haspopup="dialog"
          onClick={() => open(0)}
        >
          {hostFor(first)?.logo && (
            <span className="hk-mark hk-tile-mark hk-tile-marks">
              <HostMarks event={first} height={30} />
            </span>
          )}
          <span className="hk-tile-kicker">Latest · {whereOf(first)}</span>
          <strong>{first.name}</strong>
          <span className="hk-tile-note">{metaFor(first)?.result}</span>
        </button>
        {companies.map(({ event, index }) => tile(event, index))}
      </div>
      {colleges.length > 0 && (
        <div className="hk-bento hk-bento-three">
          {colleges.map(({ event, index }) => tile(event, index))}
        </div>
      )}
    </>
  );
}
