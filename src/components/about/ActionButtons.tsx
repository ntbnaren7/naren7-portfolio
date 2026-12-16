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
 * first iCal icon. On hover the page flips over and a green tick draws
 * itself on the back: booked. It flips back when you leave.
 */
export function BookCallButton({ now }: { now: Date }) {
  const { month, day } = dateParts(now);
  return (
    <a
      className="me-button me-book"
      href={profile.bookingUrl}
      onClick={() => playSound("click")}
      target="_blank"
      rel="noopener noreferrer"
    >
      <span className="me-calendar" aria-hidden="true">
        <span className="me-calendar-card">
          <span className="me-calendar-face me-calendar-front">
            <span className="me-calendar-month">{month}</span>
            <span className="me-calendar-day">{day}</span>
          </span>
          <span className="me-calendar-face me-calendar-back">
            <span className="me-calendar-month">{month}</span>
            <svg className="me-calendar-tick" viewBox="0 0 14 14">
              <circle cx="7" cy="7" r="5.6" />
              <path d="M4.4 7.2 6.2 9 9.7 5.3" />
            </svg>
          </span>
        </span>
      </span>
      Book a call
    </a>
  );
}

/**
 * Resume: the one filled key in the row, drawn as a sheet of Apple-blue
 * paper: faintly ruled, with a margin line, its top corner folded over,
 * and a small tag saying what you get.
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
        Resume
        <span className="me-resume-tag" aria-hidden="true">
          PDF
        </span>
      </button>
    </span>
  );
}
