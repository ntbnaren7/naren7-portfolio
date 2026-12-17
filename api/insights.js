// Visitors and page views per day since launch (as far back as the plan's
// 31-day analytics window allows; the page merges it over its saved history), read from Vercel Web
// Analytics through the same metrics endpoint `vercel metrics` uses. Needs the
// server-only env var VERCEL_ANALYTICS_TOKEN (a Vercel access token). Answers
// are cached at the edge for an hour, so the token is hit rarely.
const teamId = "team_f3eYbZ3Tn3bJcB7FNy6Zghpc";
const projectId = "prj_5fdDzjG7vEOCT4Oa5YF9PWmbovgk";
const day = 86400;
const launch = Date.parse("2026-11-26T00:00:00Z");
const windowDays = 30;

export default {
  async fetch() {
    const token = process.env.VERCEL_ANALYTICS_TOKEN;
    if (!token) {
      return Response.json({ error: "not_configured" }, { status: 503 });
    }
    const end = new Date();
    end.setUTCHours(24, 0, 0, 0);
    const start = new Date(
      Math.max(launch, end.getTime() - windowDays * day * 1000),
    );
    try {
      const response = await fetch(
        `https://api.vercel.com/metrics/v1?teamId=${teamId}`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            metrics: {
              v: {
                metric: "vercel.analytics.page_view.count",
                aggregation: "unique",
                dimensions: ["visitorId"],
              },
              p: {
                metric: "vercel.analytics.page_view.count",
                aggregation: "count",
              },
            },
            outputs: ["v", "p"],
            bucketSeconds: day,
            scope: { ownerId: teamId, projectIds: [projectId] },
            timeRange: { start: start.toISOString(), end: end.toISOString() },
          }),
          signal: AbortSignal.timeout(8000),
        },
      );
      if (!response.ok) throw new Error(`metrics ${response.status}`);
      const body = await response.json();
      const days = body.data.map((row) => ({
        date: row.timestamp.slice(0, 10),
        visitors: row.v ?? 0,
        views: row.p ?? 0,
      }));
      return Response.json(
        { days },
        {
          headers: {
            "Cache-Control":
              "public, s-maxage=3600, stale-while-revalidate=86400",
          },
        },
      );
    } catch {
      return Response.json({ error: "unavailable" }, { status: 502 });
    }
  },
};
