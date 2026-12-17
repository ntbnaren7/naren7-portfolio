import { hackathons } from "../../data/hackathons";
import { playSound } from "../../lib/sounds";
import {
  HostMark,
  HostMarks,
  hostFor,
  kindLabel,
  metaFor,
  whereOf,
} from "./hackathon-shared";

/**
 * Design 9: a bento grid. The latest event is the large tile, with what was
 * built; the record is a tile of its own; every other event is a small tile.
 */
export function HackathonBento({
  onOpen,
}: {
  onOpen: (index: number) => void;
}) {
  const [first, ...rest] = hackathons;
  const count = (kind: string) =>
    hackathons.filter((e) => metaFor(e)?.kind === kind).length;
  const wins = count("win");
  const runnerUps = count("runner-up");
  const open = (index: number) => {
    playSound("click");
    onOpen(index);
  };
  return (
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
      <div className="hk-tile hk-tile-stat" role="group" aria-label="Record">
        <span className="hk-medals" aria-hidden="true">
          {Array.from({ length: wins }, (_, i) => (
            <i key={`g${i}`} className="hk-medal hk-medal-gold">
              <b>1</b>
            </i>
          ))}
          {Array.from({ length: runnerUps }, (_, i) => (
            <i key={`s${i}`} className="hk-medal hk-medal-silver">
              <b>2</b>
            </i>
          ))}
        </span>
        <span className="hk-stat-label">
          {wins} gold{wins === 1 ? " medal" : " medals"}
          {runnerUps > 0 && `, ${runnerUps} silver`}
        </span>
        <span className="hk-stat-more">in {hackathons.length} events</span>
      </div>
      {rest.map((event, i) => (
        <button
          type="button"
          key={event.name}
          className="hk-tile"
          aria-haspopup="dialog"
          onClick={() => open(i + 1)}
        >
          <span className="hk-tile-top">
            {hostFor(event)?.logo ? (
              <span className="hk-mark hk-tile-mark">
                <HostMark event={event} height={26} />
              </span>
            ) : (
              <span className="hk-tile-venue">{metaFor(event)?.venue}</span>
            )}
            {metaFor(event)?.kind !== "built" && (
              <span className="hk-tile-chip" data-kind={metaFor(event)?.kind}>
                {kindLabel[metaFor(event)?.kind ?? "built"]}
              </span>
            )}
          </span>
          <strong>{event.name}</strong>
          <span className="hk-tile-note">{event.project}</span>
        </button>
      ))}
    </div>
  );
}
