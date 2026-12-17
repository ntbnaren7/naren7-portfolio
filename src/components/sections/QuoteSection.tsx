import { useEffect, useRef, useState } from "react";
import { profile } from "../../data/portfolio";
import { useMediaQuery } from "../../hooks/useMediaQuery";
import "../../styles/quote-designs.css";

// The quote in two parts, so a design can set the key phrase apart.
const lead =
  "By believing passionately in something that still does not exist,";
const key = "we create it.";
const tail = "The non-existent is whatever we have not sufficiently desired.";

/** The quote: the words light up one by one as it scrolls into view. */
function Reveal() {
  const ref = useRef<HTMLElement>(null);
  const words = `${lead} ${key} ${tail}`.split(" ");
  const [lit, setLit] = useState(words.length);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const update = () => {
      const el = ref.current;
      if (!el) return;
      const box = el.getBoundingClientRect();
      const vh = window.innerHeight;
      const progress = (vh * 0.9 - box.top) / (vh * 0.55 + box.height * 0.4);
      setLit(Math.round(Math.min(1, Math.max(0, progress)) * words.length));
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [words.length]);

  const keyStart = lead.split(" ").length;
  const keyEnd = keyStart + key.split(" ").length;
  return (
    <figure className="qd-reveal" ref={ref}>
      <blockquote>
        <p aria-label={`${lead} ${key} ${tail}`}>
          {words.map((word, i) => (
            <span
              key={i}
              aria-hidden="true"
              data-lit={i < lit}
              data-key={i >= keyStart && i < keyEnd}
              style={
                i >= keyStart && i < keyEnd
                  ? ({
                      "--k": i - keyStart,
                      "--n": keyEnd - keyStart,
                    } as React.CSSProperties)
                  : undefined
              }
            >
              {word}{" "}
            </span>
          ))}
        </p>
      </blockquote>
      <figcaption>{profile.quoteAuthor}</figcaption>
    </figure>
  );
}

/** The closing quote. Phones keep their own. */
export function QuoteSection() {
  const desktop = useMediaQuery("(min-width: 768px)");
  if (!desktop) {
    return (
      <div className="quote full-divider">
        <blockquote>"{profile.quote}"</blockquote>
        <p>
          <span />
          {profile.quoteAuthor}
          <span />
        </p>
      </div>
    );
  }
  return (
    <div className="qd full-divider">
      <Reveal />
    </div>
  );
}
