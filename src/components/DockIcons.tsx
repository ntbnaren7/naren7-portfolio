import type { ReactNode } from "react";

// The dock's icons, drawn by hand on a 24 × 24 grid as one family: a 1.9
// round-capped outline, equal gaps and corner radii, no fills. Each is
// nudged by eye so it looks centred in its button, not just boxed in it.
// They follow `currentColor`; the dock sets the warm off-white.
function Glyph({
  children,
  nudge = "0 0",
}: {
  children: ReactNode;
  /** Optical centring: an x y offset in SVG units. */
  nudge?: string;
}) {
  return (
    <svg
      className="dock-icon"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="var(--dock-stroke, 1.9)"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <g transform={`translate(${nudge})`}>{children}</g>
    </svg>
  );
}

/** A house: a pitched roof over straight walls, with a door in the middle. */
export const HomeIcon = () => (
  <Glyph nudge="0 0.2">
    <path d="M3.6 11.2 11.2 4.5a1.2 1.2 0 0 1 1.6 0l7.6 6.7" />
    <path d="M5.8 9.7v9.3a1 1 0 0 0 1 1h10.4a1 1 0 0 0 1-1V9.7" />
    <path d="M10 20v-4.3a2 2 0 0 1 4 0V20" />
  </Glyph>
);

/**
 * A person at a laptop, on the same 24 grid and 2-wide stroke as the
 * Lucide icons beside it: a round head, shoulders rising from behind the lid
 * of a laptop, and a line for the desk. No small parts, so it holds at 22px.
 */
export const WorkerIcon = () => (
  <svg
    className="dock-icon"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <circle cx="12" cy="6.5" r="3" />
    <path d="M6.6 13.5a5.5 5.5 0 0 1 10.8 0" />
    <path d="M5 20v-5.5a1 1 0 0 1 1-1h12a1 1 0 0 1 1 1V20" />
    <path d="M2.5 21.5h19" />
  </svg>
);

/** A briefcase: handle, body, a clasp across the strap. */
export const BriefcaseIcon = () => (
  <Glyph>
    <rect x="3.2" y="7.6" width="17.6" height="12" rx="2.4" />
    <path d="M8.8 7.6V6.3a1.6 1.6 0 0 1 1.6-1.6h3.2a1.6 1.6 0 0 1 1.6 1.6v1.3" />
    <path d="M3.2 12.8h5.6M15.2 12.8h5.6" />
    <rect x="9.6" y="11.2" width="4.8" height="3.2" rx="1" />
  </Glyph>
);

/** A trophy: cup, two handles, stem and base. */
export const TrophyIcon = () => (
  <Glyph>
    <path d="M7.4 4h9.2v5.4a4.6 4.6 0 0 1-9.2 0z" />
    <path d="M7.4 5.8H5.2a.9.9 0 0 0-.9.9v.4a3.1 3.1 0 0 0 3.1 3.1M16.6 5.8h2.2a.9.9 0 0 1 .9.9v.4a3.1 3.1 0 0 1-3.1 3.1" />
    <path d="M12 14v3.5M8.7 20.2h6.6M9.7 17.5h4.6" />
  </Glyph>
);

/** An open book, its pages curving down to the spine. */
export const BookIcon = () => (
  <Glyph>
    <path d="M12 7.3C10.3 5.9 8.1 5.3 4.8 5.4a.8.8 0 0 0-.8.8v11.3a.8.8 0 0 0 .8.8c3.3-.1 5.4.5 7.2 1.9 1.8-1.4 3.9-2 7.2-1.9a.8.8 0 0 0 .8-.8V6.2a.8.8 0 0 0-.8-.8c-3.3-.1-5.5.5-7.2 1.9zM12 7.3v12.1" />
  </Glyph>
);

/** A star with softly rounded points. */
export const StarIcon = () => (
  <Glyph nudge="0 0.2">
    <path d="m12 4 2.4 4.9 5.4.8-3.9 3.8.9 5.4L12 16.3l-4.8 2.6.9-5.4-3.9-3.8 5.4-.8z" />
  </Glyph>
);

/** A chip: a square die with a pin on every side. */
export const ChipIcon = () => (
  <Glyph>
    <rect x="6.5" y="6.5" width="11" height="11" rx="2.2" />
    <rect x="10" y="10" width="4" height="4" rx="0.8" />
    <path d="M9.5 3.5v3M14.5 3.5v3M9.5 17.5v3M14.5 17.5v3M3.5 9.5h3M3.5 14.5h3M17.5 9.5h3M17.5 14.5h3" />
  </Glyph>
);

/** A document: a sheet with a folded corner and three lines of text. */
export const DocumentIcon = () => (
  <Glyph>
    <path d="M6.4 3.6h6.7l5.3 5.3v10.5a1 1 0 0 1-1 1H6.4a1 1 0 0 1-1-1V4.6a1 1 0 0 1 1-1z" />
    <path d="M13 3.9v4.4a.6.6 0 0 0 .6.6H18" />
    <path d="M8.6 12.9h6.8M8.6 16h4.4" />
  </Glyph>
);

/** A magnifier. */
export const SearchIcon = () => (
  <Glyph nudge="-0.3 -0.3">
    <circle cx="10.7" cy="10.7" r="6.3" />
    <path d="m15.4 15.4 4.6 4.6" />
  </Glyph>
);

/** A sun: a disc with eight rays. */
export const SunIcon = () => (
  <Glyph>
    <circle cx="12" cy="12" r="3.9" />
    <path d="M12 3.4v2M12 18.6v2M3.4 12h2M18.6 12h2M5.9 5.9l1.4 1.4M16.7 16.7l1.4 1.4M18.1 5.9l-1.4 1.4M7.3 16.7l-1.4 1.4" />
  </Glyph>
);

/** A crescent moon. */
export const MoonIcon = () => (
  <Glyph nudge="0.1 0.1">
    <path d="M19.8 14.4A8.1 8.1 0 0 1 9.6 4.2a8.1 8.1 0 1 0 10.2 10.2z" />
  </Glyph>
);

/**
 * The signature sparkle: a four-point star with long sharp tips joined by
 * concave curves to a narrow waist, a little lopsided on purpose (the top
 * tip is longest, the left shortest). A dark interior, a dark contour that
 * lifts it off the button, and a clean off-white outline with sharp joins,
 * then a much smaller sparkle up and to the right, with a gap between. Both
 * are paths, with no font glyph.
 */
const star =
  "M11.6 3 Q12.3 11.5 19.4 12.2 Q12.1 13.7 10.8 21.2 Q10.1 13.6 3.2 12.9 Q10.2 11.6 11.6 3Z";
export const SparkleIcon = () => (
  <svg
    className="dock-icon dock-sparkle"
    viewBox="0 0 24 24"
    aria-hidden="true"
  >
    <path
      d={star}
      fill="var(--dock-star-fill, #0b0b0d)"
      stroke="var(--dock-star-fill, #0b0b0d)"
      strokeWidth="3.6"
      strokeLinejoin="round"
    />
    <path
      d={star}
      fill="var(--dock-star-fill, #0b0b0d)"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinejoin="miter"
      strokeMiterlimit="8"
    />
    <path
      className="dock-sparkle-small"
      d="M19.7 1.9Q19.9 4.4 22.4 4.6Q19.9 4.8 19.7 7.3Q19.5 4.8 17 4.6Q19.5 4.4 19.7 1.9Z"
      fill="currentColor"
    />
  </svg>
);
