import { useEffect, useRef } from "react";
import { profile, socials } from "../../data/portfolio";
import { socialOwner } from "../../data/socials";
import { useRootData } from "../../hooks/useRootData";
import { MenuClock } from "../MenuBar";
import { SocialIcon } from "../ui/SocialIcon";
import { PixelCity } from "./PixelCity";
import "../../styles/site-footer.css";

const pages = [
  ["Experience", "#experience"],
  ["Projects", "#projects"],
  ["Hackathons", "#hackathons"],
  ["Skills", "#skills"],
  ["Blogs", "/blogs/"],
] as const;

/**
 * The desktop footer, below the quote: one line over the pixel city, then the
 * top bar's strip. When the page reaches its very bottom, the dock's retro
 * line lets go of the dock and settles along the bottom edge of the screen
 * (`data-end` on <html>, see dock-nav.css and site-footer.css).
 */
export function SiteFooter({ onOpenResume }: { onOpenResume: () => void }) {
  const design = useRootData("footer");
  const edge = useRef<HTMLDivElement>(null);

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

  const shown =
    design === "line"
      ? pages.filter(([label]) => label === "Projects" || label === "Blogs")
      : pages;
  const links = (
    <nav className="sf-inline" aria-label="Footer">
      {shown.map(([label, href]) => (
        <a key={label} href={href}>
          {label}
        </a>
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
    <div className="menu-bar sf-bar">
      <span>© {new Date().getFullYear()} Naren A</span>
      <MenuClock />
    </div>
  );

  return (
    <div className="sf">
      {design === "line" ? (
        <div className="sf-inner sf-line">
          <p className="sf-line-text">Open to work worth doing.</p>
          <div className="sf-line-foot">
            {links}
            {socialsEl}
          </div>
          {bar}
        </div>
      ) : (
        <div className="sf-inner">
          <h3>Open to work worth doing.</h3>
          {links}
          <div className="sf-social-row">{socialsEl}</div>
          <PixelCity src="/images/about/banners/chrome-city.webp" ratio={6} />
          {bar}
        </div>
      )}
      <div className="sf-edge" ref={edge} aria-hidden="true" />
    </div>
  );
}
