import { useEffect, useState } from "react";

/** naren7's own clock, which also sets the poster's sky. */
export const timeZone = "Asia/Kolkata";

/** The current time, re-rendered on each new minute. */
export function useMinuteClock() {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    let timer: number;
    const schedule = () => {
      timer = window.setTimeout(
        () => {
          setNow(new Date());
          schedule();
        },
        60_000 - (Date.now() % 60_000) + 50,
      );
    };
    schedule();
    return () => window.clearTimeout(timer);
  }, []);
  return now;
}
