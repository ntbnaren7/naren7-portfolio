import type { ReactNode } from "react";

// The dock's icons, each drawn by hand on a 24px grid rather than taken from
// a set: a 1.7px round-capped outline for the form and a faint fill of the
// same colour for the body, so each reads as an object, not a pictogram.
// They follow `currentColor`, so the dock's hover and current colours apply.
function Glyph({
  size = 22,
  children,
}: {
  size?: number;
  children: ReactNode;
}) {
  return (
    <svg
      className="dock-icon"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.7}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {children}
    </svg>
  );
}

const body = { fill: "currentColor", fillOpacity: 0.16 } as const;

/** A house: pitched roof, a body with a chimney, an arched door. */
export const HomeIcon = () => (
  <Glyph>
    <path
      d="M5.2 10.6V19a1 1 0 0 0 1 1h11.6a1 1 0 0 0 1-1v-8.4L12 4.2z"
      {...body}
      stroke="none"
    />
    <path d="M3.4 11.4 11.2 4.6a1.2 1.2 0 0 1 1.6 0l7.8 6.8" />
    <path d="M5.2 10v9a1 1 0 0 0 1 1h11.6a1 1 0 0 0 1-1v-9" />
    <path d="M16 6.2V4.4h2.1v3.5" />
    <path d="M9.9 20v-4.2a2.1 2.1 0 0 1 4.2 0V20" />
  </Glyph>
);

/** A briefcase: handle, body, a clasp across the strap. */
export const BriefcaseIcon = () => (
  <Glyph>
    <rect
      x="3"
      y="7.8"
      width="18"
      height="12"
      rx="2.2"
      {...body}
      stroke="none"
    />
    <rect x="3" y="7.8" width="18" height="12" rx="2.2" />
    <path d="M8.8 7.8V6.4a1.6 1.6 0 0 1 1.6-1.6h3.2a1.6 1.6 0 0 1 1.6 1.6v1.4" />
    <path d="M3 13.2h6.2M14.8 13.2H21" />
    <rect x="9.2" y="11.7" width="5.6" height="3" rx="1" />
  </Glyph>
);

/** An open folder with a sheet showing behind it. */
export const FolderIcon = () => (
  <Glyph>
    <path d="M3.4 9.2V6.6a1.4 1.4 0 0 1 1.4-1.4h4.1l1.9 2.1h6.6a1.4 1.4 0 0 1 1.4 1.4v1" />
    <path
      d="M2.9 18.2 4.4 11a1.3 1.3 0 0 1 1.3-1h14.9a1 1 0 0 1 1 1.2l-1.6 7.2a1.4 1.4 0 0 1-1.4 1.1H4.2a1.1 1.1 0 0 1-1.3-1.3z"
      {...body}
    />
    <path d="M2.9 18.2 4.4 11a1.3 1.3 0 0 1 1.3-1h14.9a1 1 0 0 1 1 1.2l-1.6 7.2a1.4 1.4 0 0 1-1.4 1.1H4.2a1.1 1.1 0 0 1-1.3-1.3z" />
  </Glyph>
);

/** A trophy: cup with a star, handles, stem, base. */
export const TrophyIcon = () => (
  <Glyph>
    <path d="M7.4 3.8h9.2v5.6a4.6 4.6 0 0 1-9.2 0z" {...body} stroke="none" />
    <path d="M7.4 3.8h9.2v5.6a4.6 4.6 0 0 1-9.2 0z" />
    <path d="M7.4 5.6H5.1a.9.9 0 0 0-.9.9v.4a3.2 3.2 0 0 0 3.3 3.2M16.6 5.6h2.3a.9.9 0 0 1 .9.9v.4a3.2 3.2 0 0 1-3.3 3.2" />
    <path d="M12 14v3.3M8.6 20.2h6.8M9.6 17.3h4.8" />
    <path
      d="m12 6.2.7 1.5 1.6.2-1.2 1.1.3 1.6-1.4-.8-1.4.8.3-1.6-1.2-1.1 1.6-.2z"
      strokeWidth={1.2}
    />
  </Glyph>
);

/** Sparkles: one large four-point star and two small ones. */
export const SparklesIcon = () => (
  <Glyph>
    <path
      d="M10.4 4.2c.6 3.9 2.4 5.7 6.3 6.3-3.9.6-5.7 2.4-6.3 6.3-.6-3.9-2.4-5.7-6.3-6.3 3.9-.6 5.7-2.4 6.3-6.3z"
      {...body}
    />
    <path d="M10.4 4.2c.6 3.9 2.4 5.7 6.3 6.3-3.9.6-5.7 2.4-6.3 6.3-.6-3.9-2.4-5.7-6.3-6.3 3.9-.6 5.7-2.4 6.3-6.3z" />
    <path
      d="M18.2 15.4c.2 1.6.9 2.3 2.5 2.5-1.6.2-2.3.9-2.5 2.5-.2-1.6-.9-2.3-2.5-2.5 1.6-.2 2.3-.9 2.5-2.5z"
      strokeWidth={1.4}
    />
    <path d="M18.4 3.4v2.4M17.2 4.6h2.4" strokeWidth={1.4} />
  </Glyph>
);

/** An open book, pages curving in to the spine. */
export const BookIcon = () => (
  <Glyph>
    <path
      d="M12 7.3C10.3 5.9 8.1 5.3 4.8 5.4a.8.8 0 0 0-.8.8v11.3a.8.8 0 0 0 .8.8c3.3-.1 5.4.5 7.2 1.9z"
      {...body}
    />
    <path
      d="M12 7.3C13.7 5.9 15.9 5.3 19.2 5.4a.8.8 0 0 1 .8.8v11.3a.8.8 0 0 1-.8.8c-3.3-.1-5.4.5-7.2 1.9z"
      {...body}
      fillOpacity={0.07}
    />
    <path d="M12 7.3C10.3 5.9 8.1 5.3 4.8 5.4a.8.8 0 0 0-.8.8v11.3a.8.8 0 0 0 .8.8c3.3-.1 5.4.5 7.2 1.9 1.8-1.4 3.9-2 7.2-1.9a.8.8 0 0 0 .8-.8V6.2a.8.8 0 0 0-.8-.8c-3.3-.1-5.5.5-7.2 1.9zM12 7.3v12.1" />
  </Glyph>
);

/** A star with softly rounded points. */
export const StarIcon = () => (
  <Glyph>
    <path
      d="m12 3.9 2.4 4.9 5.4.8-3.9 3.8.9 5.4L12 16.2l-4.8 2.6.9-5.4-3.9-3.8 5.4-.8z"
      {...body}
    />
    <path d="m12 3.9 2.4 4.9 5.4.8-3.9 3.8.9 5.4L12 16.2l-4.8 2.6.9-5.4-3.9-3.8 5.4-.8z" />
  </Glyph>
);

/** A magnifier with a glint on the glass. */
export const SearchIcon = () => (
  <Glyph>
    <circle cx="10.6" cy="10.6" r="6.4" {...body} stroke="none" />
    <circle cx="10.6" cy="10.6" r="6.4" />
    <path d="m15.4 15.4 4.6 4.6" />
    <path d="M7.6 9.6a3.3 3.3 0 0 1 2.2-2.2" strokeWidth={1.4} />
  </Glyph>
);

/** A sun with eight rays (shown in light mode's toggle). */
export const SunIcon = () => (
  <Glyph>
    <circle cx="12" cy="12" r="4" {...body} stroke="none" />
    <circle cx="12" cy="12" r="4" />
    <path d="M12 3.2v2M12 18.8v2M3.2 12h2M18.8 12h2M5.8 5.8l1.4 1.4M16.8 16.8l1.4 1.4M18.2 5.8l-1.4 1.4M7.2 16.8l-1.4 1.4" />
  </Glyph>
);

/** A crescent moon with a small star. */
export const MoonIcon = () => (
  <Glyph>
    <path
      d="M19.8 14.3A8.1 8.1 0 0 1 9.7 4.2a8.1 8.1 0 1 0 10.1 10.1z"
      {...body}
    />
    <path d="M19.8 14.3A8.1 8.1 0 0 1 9.7 4.2a8.1 8.1 0 1 0 10.1 10.1z" />
    <path d="M17 4.4v2.2M15.9 5.5h2.2" strokeWidth={1.4} />
  </Glyph>
);
