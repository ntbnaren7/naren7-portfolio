import { useEffect, useState } from "react";
import { timeoutSignal } from "../lib/timeout-signal";

/**
 * Counts this visitor as a reader of the post (once per visitor, server-side)
 * and returns how many people have read it, or undefined until it's known or
 * if the count is unavailable. A prerendered page waits until it's actually
 * shown, so speculation rules don't count anyone.
 */
export function useBlogReads(slug: string | undefined) {
  const [count, setCount] = useState<number>();

  useEffect(() => {
    if (!slug) return;
    let active = true;

    function record() {
      fetch("/api/blog-reads", {
        method: "POST",
        cache: "no-store",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ slug }),
        signal: timeoutSignal(8000),
      })
        .then((response) => (response.ok ? response.json() : undefined))
        .then((counts?: Record<string, number>) => {
          if (active && counts) setCount(counts[slug!]);
        })
        .catch(() => {});
    }

    const doc = document as Document & { prerendering?: boolean };
    if (doc.prerendering) {
      document.addEventListener("prerenderingchange", record, { once: true });
    } else {
      record();
    }
    return () => {
      active = false;
      document.removeEventListener("prerenderingchange", record);
    };
  }, [slug]);

  return count;
}
