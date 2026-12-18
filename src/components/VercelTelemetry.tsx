import { useEffect, useState } from "react";
import { Analytics } from "@vercel/analytics/react";
import { SpeedInsights } from "@vercel/speed-insights/react";

type PrerenderDocument = Document & { prerendering?: boolean };

export function VercelTelemetry() {
  // Pages are rendered ahead of time in the background; only count a visit
  // once the page is actually shown.
  const [shown, setShown] = useState(
    () => !(document as PrerenderDocument).prerendering,
  );
  useEffect(() => {
    if (shown) return;
    const show = () => setShown(true);
    document.addEventListener("prerenderingchange", show, { once: true });
    return () => document.removeEventListener("prerenderingchange", show);
  }, [shown]);

  if (!import.meta.env.PROD || !shown) return null;

  return (
    <>
      <Analytics />
      <SpeedInsights />
    </>
  );
}
