import { ArrowUpRight } from "lucide-react";
import { profile, socials } from "../../data/portfolio";
import { socialOwner } from "../../data/socials";
import { SocialIcon } from "../ui/SocialIcon";
import { MenuClock } from "../MenuBar";
import { PixelCity } from "./PixelCity";
import "../../styles/site-footer.css";

const links = [
  ["Experience", "#experience"],
  ["Projects", "#projects"],
  ["Hackathons", "#hackathons"],
  ["Skills", "#skills"],
  ["Blogs", "/blogs/"],
  ["Resume", "/resume/"],
  ["Book a call", profile.bookingUrl],
  ["Email", profile.contactUrl],
] as const;

/**
 * The desktop footer reads like a closing hero: a huge "open to work" line, the sitemap and profile pictures, and the
 * chrome city drawn in pixels rising at the bottom.
 */
export function SiteFooter() {
  return (
    <div className="sf">
      <div className="menu-bar sf-bar">
        <span className="sf-bar-copy">
          © {new Date().getFullYear()} Naren A
        </span>
        <MenuClock />
      </div>
      <div className="sf-hero">
        <p className="sf-eyebrow">Have something in mind?</p>
        <a className="sf-big" href={profile.contactUrl}>
          Open to work
          <br />
          <em>worth doing.</em>
          <ArrowUpRight size={44} strokeWidth={1.6} aria-hidden="true" />
        </a>
        <nav className="sf-links" aria-label="Footer">
          {links.map(([label, href]) => (
            <a
              key={label}
              href={href}
              {...(href.startsWith("http")
                ? { target: "_blank", rel: "noreferrer" }
                : {})}
            >
              {label}
            </a>
          ))}
        </nav>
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
      </div>
      <PixelCity src="/images/about/banners/chrome-city.webp" />
    </div>
  );
}
