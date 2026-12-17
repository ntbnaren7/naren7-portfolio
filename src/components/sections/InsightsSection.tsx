import { useEffect, useState, type PointerEvent } from "react";
import snapshot from "../../data/insights-snapshot.json";
import { timeoutSignal } from "../../lib/timeout-signal";
import { SectionHeading } from "../ui/SectionHeading";
import "../../styles/insights.css";

type Day = { date: string; visitors: number; views: number };

const number = new Intl.NumberFormat("en");

// Nothing is counted from before the site went live.
const launch = "2026-11-26";

const W = 880;
const H = 180;
const padY = 14;

type Point = [number, number];

// A smooth curve through the points (Catmull-Rom as Béziers), kept inside the
// chart so it never dips below the baseline.
function curve(points: Point[]) {
  const clampY = (y: number) => Math.min(H - padY, Math.max(padY, y));
  let d = `M${points[0][0]} ${points[0][1]}`;
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[i - 1] ?? points[i];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = points[i + 2] ?? p2;
    const c1x = p1[0] + (p2[0] - p0[0]) / 6;
    const c1y = clampY(p1[1] + (p2[1] - p0[1]) / 6);
    const c2x = p2[0] - (p3[0] - p1[0]) / 6;
    const c2y = clampY(p2[1] - (p3[1] - p1[1]) / 6);
    d += `C${c1x} ${c1y} ${c2x} ${c2y} ${p2[0]} ${p2[1]}`;
  }
  return d;
}

/**
 * Traffic since the site went live, straight on the page: three large figures
 * and a skyline of one bar for every day (people in blue, the rest of that
 * day's pages in silver), with the busiest day called out. Read live from /api/insights, merged over
 * the bundled history so days Vercel no longer serves are kept; the bundled
 * snapshot shows until it answers or if it cannot.
 */
export function InsightsSection() {
  const [days, setDays] = useState<Day[]>(snapshot.days);

  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/insights", { signal: timeoutSignal(8000, controller.signal) })
      .then((response) => (response.ok ? response.json() : Promise.reject()))
      .then((data) => {
        if (!Array.isArray(data?.days) || data.days.length === 0) return;
        const merged = new Map(snapshot.days.map((day) => [day.date, day]));
        for (const day of data.days as Day[]) {
          if (day.date >= launch) merged.set(day.date, day);
        }
        setDays(
          [...merged.values()].sort((a, b) => (a.date < b.date ? -1 : 1)),
        );
      })
      .catch(() => {});
    return () => controller.abort();
  }, []);

  const [hover, setHover] = useState<number | null>(null);
  const views = days.reduce((total, day) => total + day.views, 0);
  const visitors = days.reduce((total, day) => total + day.visitors, 0);
  const peak = Math.max(...days.map((day) => day.views), 1);
  const last = days.length - 1;
  const x = (i: number) => (i / Math.max(last, 1)) * W;
  const y = (value: number) => H - padY - (value / peak) * (H - padY * 2);
  const viewPoints: Point[] = days.map((day, i) => [x(i), y(day.views)]);
  const visitorPoints: Point[] = days.map((day, i) => [x(i), y(day.visitors)]);
  const viewLine = curve(viewPoints);
  const visitorLine = curve(visitorPoints);
  const area = (line: string) => `${line}L${W} ${H}L0 ${H}Z`;
  const shown = hover ?? last;

  const track = (event: PointerEvent<HTMLDivElement>) => {
    const box = event.currentTarget.getBoundingClientRect();
    const fraction = (event.clientX - box.left) / box.width;
    setHover(Math.min(last, Math.max(0, Math.round(fraction * last))));
  };

  return (
    <section id="insights" className="portfolio-section insights-section">
      <SectionHeading>who&rsquo;s been here / insights.</SectionHeading>
      <div className="in-wrap">
        <dl className="in-figures">
          <div data-kind="visitors">
            <dd>{number.format(visitors)}</dd>
            <dt>Visitors</dt>
          </div>
          <div data-kind="views">
            <dd>{number.format(views)}</dd>
            <dt>Page views</dt>
          </div>
        </dl>
        <div
          className="in-graph"
          onPointerMove={track}
          onPointerLeave={() => setHover(null)}
          role="img"
          aria-label={`Visitors and page views for every day: ${number.format(visitors)} visitors, ${number.format(views)} page views`}
        >
          <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none">
            <defs>
              <linearGradient id="in-fill-v" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="var(--blue-a)" stopOpacity=".32" />
                <stop offset="1" stopColor="var(--blue-b)" stopOpacity="0" />
              </linearGradient>
              <linearGradient id="in-fill-p" x1="0" y1="0" x2="0" y2="1">
                <stop
                  offset="0"
                  stopColor="var(--silver-a)"
                  stopOpacity=".22"
                />
                <stop offset="1" stopColor="var(--silver-a)" stopOpacity="0" />
              </linearGradient>
            </defs>
            <path className="in-area-p" d={area(viewLine)} />
            <path className="in-area-v" d={area(visitorLine)} />
            <path className="in-line-p" d={viewLine} />
            <path className="in-line-v" d={visitorLine} />
          </svg>
          <i
            className="in-cursor"
            style={{ left: `${(shown / Math.max(last, 1)) * 100}%` }}
            data-live={hover === null}
          />
          {(
            [
              ["views", days[shown].views],
              ["visitors", days[shown].visitors],
            ] as const
          ).map(([kind, value]) => (
            <b
              key={kind}
              className="in-dot"
              data-kind={kind}
              data-live={hover === null}
              style={{
                left: `${(shown / Math.max(last, 1)) * 100}%`,
                top: `${(y(value) / H) * 100}%`,
              }}
            />
          ))}
          {hover !== null && (
            <p
              className="in-tip"
              style={{ left: `${(hover / Math.max(last, 1)) * 100}%` }}
            >
              <span data-kind="visitors">{days[hover].visitors} visitors</span>
              <span data-kind="views">{days[hover].views} page views</span>
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
