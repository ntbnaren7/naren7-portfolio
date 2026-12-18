import { SiDiscord } from "react-icons/si";
import { madly } from "../../data/madly";

// The madly. wordmark, as on the madly. site (public/madly-logo.svg there).
function MadlyLogo() {
  return (
    <svg
      className="madly-logo"
      viewBox="0 0 1023 306"
      role="img"
      aria-label="madly."
    >
      <path
        fill="#000"
        d="M167,4L413,4l12,19l15,24l9,15l1-30l4-24l1-4L582,4l13,19l15,22l9,14l1-26l5-29l98,0l0,179l53,0l-7-8l-11-12l-18-18l0-113l4-26l1-2L932,4l0,163l-7,19l2,1l74,0l18,1l0,82l-12,31l-1,1l-88,0l-1-1l0-81l5-20l-30,1l-1,101l-272,0l0-50l-5,4l-7,8l-27,27l-7,8l-3,3L5,302l-1-1L4,78L18,58l8-11l94-1l13-12l8-7L161,9Z"
      />
      <path
        fill="#f90100"
        d="M176,13l101,0l2,4l-1,8l-1,229l-1,1l-65,0L210,74l-20-1l0,173l-1,9l-65,0l-1-1l0-135l-18,1l-3-1l0,135l-1,1l-69,0L32,60l93-1l9-9l8-7l15-14l8-7Z M297,13l110,0l12,21l10,17l15,26l7,13l0,164l-1,1l-65,0l0-103l-22,0l0,102l-1,1l-65,0Zm66,54l0,39l22,0l-2-5L369,75l-5-8Z M470,13l106,0l7,10l15,24l14,22l9,15l1,2l0,120l-2,5l-12,12l-7,8l-7,7l-7,8l-9,9l-108,0Zm66,60l0,122l21,0l0-122Z M642,13l69,0l0,182l74,0l0,60l-143,0Z M761,14l67,0l0,91l21-1l1-90l70,0l0,138l-40,0l0,102l-1,1l-68,0l-1-102l-49-49Z M941,200l66,0l0,55l-65,0l-1-1Z"
      />
    </svg>
  );
}

/** "Join madly.": the build space's wordmark, what it is, and the way in. */
export function MadlyCard({ slug }: { slug: string }) {
  return (
    <section className="reader-madly" aria-labelledby="reader-madly-title">
      <h2 id="reader-madly-title">Join madly.</h2>
      <div className="reader-madly-card">
        <MadlyLogo />
        <p className="reader-madly-trio">
          {madly.trio.map((word) => (
            <span key={word}>{word}</span>
          ))}
        </p>
        <p className="reader-madly-tagline">{madly.tagline}</p>
        <p className="reader-madly-text">{madly.description}</p>
        {slug === madly.originSlug && (
          <p className="reader-madly-origin">
            madly. is the practical side of this post.
          </p>
        )}
        <div className="reader-madly-actions">
          <a
            className="reader-madly-join"
            href={madly.invite}
            target="_blank"
            rel="noopener noreferrer"
          >
            <SiDiscord aria-hidden="true" />
            Join the Discord
          </a>
          <span className="reader-madly-note">Free and open to anyone.</span>
        </div>
      </div>
    </section>
  );
}
