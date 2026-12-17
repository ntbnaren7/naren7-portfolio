import { useEffect, useState } from "react";
import snapshot from "../../data/insights-snapshot.json";
import { timeoutSignal } from "../../lib/timeout-signal";
import { SectionHeading } from "../ui/SectionHeading";
import "../../styles/projects-showcase.css";
import "../../styles/insights.css";

type Day = { date: string; visitors: number; views: number };

const number = new Intl.NumberFormat("en");

function change(now: number, before: number) {
  if (!before) return null;
  return ((now - before) / before) * 100;
}

const weekday = new Intl.DateTimeFormat("en", { weekday: "short" });
const dayName = (date: string) => weekday.format(new Date(`${date}T12:00:00`));

/**
 * Traffic over the last seven days in a small Mac window: the two totals and
 * their change on the left, one pair of bars per day on the right (the tall
 * one is page views, the blue one inside it visitors). Read live from
 * /api/insights; the bundled snapshot shows until it answers or if it cannot.
 */
export function InsightsSection() {
  const [days, setDays] = useState<Day[]>(snapshot.days);

  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/insights", { signal: timeoutSignal(8000, controller.signal) })
      .then((response) => (response.ok ? response.json() : Promise.reject()))
      .then((data) => {
        if (Array.isArray(data?.days) && data.days.length >= 8) {
          setDays(data.days);
        }
      })
      .catch(() => {});
    return () => controller.abort();
  }, []);

  const week = days.slice(-7);
  const before = days.slice(-14, -7);
  const sum = (list: Day[], key: "visitors" | "views") =>
    list.reduce((total, day) => total + day[key], 0);
  const figures = [
    { label: "People who came", key: "visitors" as const },
    { label: "Pages they opened", key: "views" as const },
  ].map((item) => ({
    ...item,
    total: sum(week, item.key),
    delta: change(sum(week, item.key), sum(before, item.key)),
  }));
  const max = Math.max(...week.map((day) => day.views), 1);

  return (
    <section id="insights" className="portfolio-section insights-section">
      <SectionHeading>who&rsquo;s been here / insights.</SectionHeading>
      <div className="in-win">
        <div className="in-bar">
          <div className="pj-mac-lights" aria-hidden="true">
            <i className="pj-light pj-light-red" />
            <i className="pj-light pj-light-yellow" />
            <i className="pj-light pj-light-green" />
          </div>
          <span>Traffic · past 7 days</span>
        </div>
        <div className="in-body">
          <dl className="in-read">
            {figures.map((item) => (
              <div key={item.key} data-key={item.key}>
                <dd>
                  <strong>{number.format(item.total)}</strong>
                  {item.delta !== null && (
                    <span data-down={item.delta < 0}>
                      {item.delta < 0 ? "−" : "+"}
                      {Math.abs(item.delta).toFixed(0)}%
                    </span>
                  )}
                </dd>
                <dt>{item.label}</dt>
              </div>
            ))}
          </dl>
          <ul
            className="in-bars"
            aria-label="Visitors and views for each of the last seven days"
          >
            {week.map((day) => (
              <li
                key={day.date}
                tabIndex={0}
                title={`${dayName(day.date)}: ${day.visitors} visitors, ${day.views} views`}
              >
                <div className="in-track">
                  <i
                    className="in-views"
                    style={{ height: `${(day.views / max) * 100}%` }}
                  />
                  <i
                    className="in-visitors"
                    style={{ height: `${(day.visitors / max) * 100}%` }}
                  />
                  <span className="in-tip">
                    {day.visitors} · {day.views}
                  </span>
                </div>
                <small>{dayName(day.date)}</small>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
