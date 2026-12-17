import { hackathons } from "../../data/hackathons";
import { playSound } from "../../lib/sounds";
import {
  HostMarks,
  hostFor,
  kindLabel,
  metaFor,
  whereOf,
} from "./hackathon-shared";

/**
 * Design 3: a bento grid. The latest event is the large tile, with what was
 * built; the record is a tile of its own; every other event is a small tile.
 *
 * Design 4 (`split`): the same grid for the company hackathons only, with no
 * record tile, and the college events that placed in a plain list beneath it.
 * Design 5 (`split` with `below="cells"`): the same, but the college events are
 * three more tiles in a row of their own.
 */
export function HackathonBento({
  onOpen,
  split = false,
  below = "list",
}: {
  onOpen: (index: number) => void;
  split?: boolean;
  /** What the college events are shown as beneath the grid in split mode. */
  below?: "list" | "cells";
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
  const tile = (event: (typeof hackathons)[number], index: number) => (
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
            className={`hk-mark hk-tile-mark hk-tile-marks${metaFor(event)?.partner ? "" : " hk-solo"}`}
          >
            <HostMarks
              event={event}
              height={metaFor(event)?.markHeight ?? 22}
            />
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
  );
  const others = split
    ? hackathons
        .map((event, index) => ({ event, index }))
        .filter(({ event }) => !hostFor(event)?.logo)
    : [];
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
        {!split && (
          <div
            className="hk-tile hk-tile-stat"
            role="group"
            aria-label={`${wins} gold medals and ${runnerUps} silver in ${hackathons.length} events`}
          >
            <span className="hk-medals" aria-hidden="true">
              {Array.from({ length: wins }, (_, i) => (
                <img
                  key={`g${i}`}
                  className="hk-medal"
                  src="/images/hackathons/medals/medal-gold.webp"
                  alt=""
                  width={40}
                  height={40}
                />
              ))}
              {Array.from({ length: runnerUps }, (_, i) => (
                <img
                  key={`s${i}`}
                  className="hk-medal"
                  src="/images/hackathons/medals/medal-silver.webp"
                  alt=""
                  width={40}
                  height={40}
                />
              ))}
            </span>
            <span className="hk-stat-label">
              {wins} {wins === 1 ? "win" : "wins"}
              {runnerUps > 0 && ` · ${runnerUps} runner-up`}
            </span>
            <span className="hk-stat-more">in {hackathons.length} events</span>
          </div>
        )}
        {rest.map((event, i) =>
          split && !hostFor(event)?.logo ? null : tile(event, i + 1),
        )}
      </div>
      {others.length > 0 && below === "cells" && (
        <div className="hk-bento hk-bento-three">
          {others.map(({ event, index }) => tile(event, index))}
        </div>
      )}
      {others.length > 0 && below === "list" && (
        <ul className="hk-rest">
          {others.map(({ event, index }) => (
            <li key={event.name}>
              <button
                type="button"
                className="hk-tile hk-wide"
                aria-haspopup="dialog"
                onClick={() => open(index)}
              >
                <span className="hk-rest-name">{event.name}</span>
                <span className="hk-rest-where">{metaFor(event)?.venue}</span>
                {metaFor(event)?.kind !== "built" && (
                  <span
                    className="hk-tile-chip"
                    data-kind={metaFor(event)?.kind}
                  >
                    {kindLabel[metaFor(event)?.kind ?? "built"]}
                  </span>
                )}
              </button>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
