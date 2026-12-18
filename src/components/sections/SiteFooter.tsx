import { Fragment, useEffect, useRef } from "react";
import { profile, socials } from "../../data/portfolio";
import { socialOwner } from "../../data/socials";
import { useMediaQuery } from "../../hooks/useMediaQuery";
import { SocialIcon } from "../ui/SocialIcon";
import { FooterClock } from "./FooterClock";
import { PixelCity } from "./PixelCity";
// For --silver, the heading's brushed fill (pages without the quote need it).
import "../../styles/quote.css";
import "../../styles/site-footer.css";

const pages = [
  ["Experience", "#experience"],
  ["Projects", "#projects"],
  ["Hackathons", "#hackathons"],
  ["Skills", "#skills"],
  ["Blogs", "/blogs/"],
] as const;

/**
 * The desktop footer, below the quote: one line over the pixel city, then a
 * strip with the copyright and the visitor's time. When the page reaches its very bottom, the dock's retro
 * line lets go of the dock and settles along the bottom edge of the screen
 * (`data-end` on <html>, see dock-nav.css and site-footer.css).
 */
export function SiteFooter({
  onOpenResume,
  base = "",
  title = "Open to work worth doing.",
}: {
  onOpenResume: () => void;
  /** Where the section links point: "" on the home page, "/" elsewhere. */
  base?: string;
  /** The line over the links; blog posts thank the reader instead. */
  title?: string;
}) {
  const edge = useRef<HTMLDivElement>(null);
  const phone = useMediaQuery("(max-width: 767px)");

  useEffect(() => {
    const target = edge.current;
    if (!target) return;
    const root = document.documentElement;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) root.dataset.end = "true";
      else delete root.dataset.end;
    });
    observer.observe(target);
    return () => {
      observer.disconnect();
      delete root.dataset.end;
    };
  }, []);

  const links = (
    <nav className="sf-inline" aria-label="Footer">
      {pages.map(([label, href]) => (
        <Fragment key={label}>
          {label === "Blogs" && (
            <span className="sf-break" aria-hidden="true" />
          )}
          <a href={href.startsWith("#") ? base + href : href}>{label}</a>
        </Fragment>
      ))}
      <a
        href="/resume/"
        onClick={(event) => {
          event.preventDefault();
          onOpenResume();
        }}
      >
        Resume
      </a>
      <a href={profile.contactUrl}>Email</a>
    </nav>
  );
  const socialsEl = (
    <div className="sf-socials">
      {socials.map((social) => (
        <a
          key={social.name}
          href={social.url}
          target="_blank"
          rel="noreferrer"
          aria-label={social.name}
          title={social.name}
        >
          <img
            src={social.avatar ?? socialOwner.avatar}
            alt=""
            width={44}
            height={44}
            loading="lazy"
          />
          <span className="sf-badge">
            <SocialIcon name={social.variant} size={9} />
          </span>
        </a>
      ))}
    </div>
  );
  const bar = (
    <div className="sf-bar">
      <span>© {new Date().getFullYear()} Naren A</span>
      <FooterClock />
    </div>
  );

  return (
    <div className="sf">
      <div className="sf-inner">
        <h3>{title}</h3>
        {links}
        <div className="sf-social-row">{socialsEl}</div>
        <PixelCity
          src="/images/about/banners/chrome-city.webp"
          ratio={3.7}
          cell={phone ? 1.6 : undefined}
        />
        {bar}
      </div>
      <div className="sf-edge" ref={edge} aria-hidden="true" />
    </div>
  );
}
