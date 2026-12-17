// Every icon in the dock and the search comes from Lucide, the open-source set
// the Mohan SP site also uses, except this one: his paper-cut star.
/**
 * The paper-cut star from the Mohan SP dock (his Sponsor icon, used with his
 * blessing): a star cut from paper with a soft shadow, drawn on a 64 grid and
 * turned 8 degrees, a half-filled ink star on it, a small orange sparkle top
 * right and two whiskers beneath. Paper and ink swap with the theme through
 * `--pstar-paper` and `--pstar-ink`.
 */
const paperStar = "M29 10 35 25 51 30 36 37 30 54 23 39 8 33 23 26Z";
export const PaperStarIcon = () => (
  <svg
    className="dock-icon dock-paper-star"
    viewBox="0 0 64 64"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.5"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <g transform="rotate(8 32 32)">
      <path
        d={paperStar}
        transform="translate(1 2)"
        fill="var(--pstar-ink, #111)"
        stroke="var(--pstar-ink, #111)"
        strokeWidth="10"
        opacity="0.16"
      />
      <path
        d={paperStar}
        fill="var(--pstar-paper, #fff)"
        stroke="var(--pstar-paper, #fff)"
        strokeWidth="9"
      />
      <path
        d="m29 10 1 23 21-3-15 7-6 17V33L8 33l15-7Z"
        fill="var(--pstar-ink, currentColor)"
        stroke="var(--pstar-ink, currentColor)"
        strokeWidth="1.5"
      />
      <path
        d="m47 8 1 5 5 2-5 2-1 5-2-5-4-2 4-2Z"
        fill="#ff9f0a"
        stroke="#ff9f0a"
        strokeWidth="2"
      />
      <path
        d="m12 47-2 3m34-3 3 3"
        stroke="var(--pstar-paper, #fff)"
        strokeWidth="2.5"
      />
    </g>
  </svg>
);
