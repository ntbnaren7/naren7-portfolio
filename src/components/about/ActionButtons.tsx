import { ArrowUpRight, CalendarClock } from "lucide-react";
import { playSound } from "../../lib/sounds";
import { profile } from "../../data/portfolio";
import { timeZone } from "./content";
import "../../styles/action-buttons.css";

const dateParts = (date: Date) => ({
  month: new Intl.DateTimeFormat("en-GB", { timeZone, month: "short" })
    .format(date)
    .toUpperCase(),
  day: new Intl.DateTimeFormat("en-GB", { timeZone, day: "numeric" }).format(
    date,
  ),
});

/**
 * Book a call: a little desk calendar showing today in Madurai, after the
 * first iCal icon. The key itself presses like a key. In the lid design
 * (design lab) its face hinges open to show where the key leads.
 */
export function BookCallButton({ now }: { now: Date }) {
  const { month, day } = dateParts(now);
  // Where the key leads, shown under the lid in the lid design.
  const host = new URL(profile.bookingUrl).hostname.replace(/^www\./, "");
  return (
    <a
      className="me-button me-book"
      href={profile.bookingUrl}
      onClick={() => playSound("click")}
      target="_blank"
      rel="noopener noreferrer"
    >
      <span className="me-book-lid">
        <span className="me-calendar" aria-hidden="true">
          <span className="me-calendar-month">{month}</span>
          <span className="me-calendar-day">{day}</span>
        </span>
        Book a call
        <span className="me-book-back" aria-hidden="true">
          <CalendarClock size={15} strokeWidth={1.9} />
          Pick a time
        </span>
      </span>
      <span className="me-book-inside" aria-hidden="true">
        <ArrowUpRight size={15} strokeWidth={2} />
        {host}
      </span>
    </a>
  );
}

/**
 * Resume: the one blue key in the row, in the same Aqua blue as the menu bar
 * and the dock, with a small page glyph in front of the word.
 */
export function ResumeButton({ onOpen }: { onOpen: () => void }) {
  return (
    <span className="me-resume-wrap">
      <button
        type="button"
        className="me-resume"
        onClick={() => {
          playSound("click");
          onOpen();
        }}
        aria-haspopup="dialog"
        aria-controls="resume-preview"
      >
        <svg viewBox="0 0 20 20" aria-hidden="true">
          <path d="M5 2.5h6l4 4V17a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V3.5a1 1 0 0 1 1-1Z" />
          <path d="M11 2.5v4h4M7 11h6M7 14h4" />
        </svg>
        Resume
      </button>
    </span>
  );
}
