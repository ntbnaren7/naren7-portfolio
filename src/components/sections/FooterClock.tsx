import { useMinuteClock } from "../../hooks/useMinuteClock";

const dayFormat = new Intl.DateTimeFormat(undefined, {
  weekday: "short",
  day: "numeric",
  month: "short",
});
const timeFormat = new Intl.DateTimeFormat(undefined, {
  hour: "numeric",
  minute: "2-digit",
});

/** "Wed 16 Dec", always in that order, like the Mac menu bar. */
function menuDay(date: Date) {
  const parts = dayFormat.formatToParts(date);
  const part = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find((item) => item.type === type)?.value ?? "";
  return `${part("weekday")} ${part("day")} ${part("month")}`;
}

/** The visitor's local date and time, updated on the minute. */
export function FooterClock() {
  const now = useMinuteClock();
  return (
    <time className="sf-clock" dateTime={now.toISOString()}>
      <span>{menuDay(now)}</span>
      <span>{timeFormat.format(now)}</span>
    </time>
  );
}
