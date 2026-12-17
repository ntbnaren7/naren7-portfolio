import { profile, socials } from "../../data/portfolio";
import { Icon } from "../ui/Icon";
import { SocialHoverCard } from "../ui/SocialHoverCard";
import { ResumeButton } from "../ui/ResumeButton";
import { BookingLink } from "../ui/BookingLink";

export function ProfileHeader({ onOpenResume }: { onOpenResume: () => void }) {
  return (
    <>
      <header className="profile-header full-divider">
        <div className="profile-identity">
          <div className="avatar-frame">
            <img
              src={profile.avatar}
              alt={`${profile.name}'s profile`}
              width={80}
              height={80}
            />
          </div>
          <div className="profile-name">
            <h1>{profile.name}</h1>
            <p>{profile.age}</p>
          </div>
        </div>
        {/* Phones: icon-only socials beside the name (see mobile.css). */}
        <div className="mobile-socials">
          {socials.map((social) => (
            <a
              key={social.name}
              href={social.url}
              target="_blank"
              rel="noreferrer"
              aria-label={social.name}
            >
              <Icon name={social.icon} size={20} />
            </a>
          ))}
          <a href={profile.contactUrl} aria-label="Email">
            <Icon name="mail" size={20} />
          </a>
        </div>
      </header>
      <section className="introduction" aria-label="About me">
        {/* Phones: a shorter three-line bio (see mobile.css). */}
        <div className="mobile-bio">
          <p>
            <strong>{profile.introductionTitle}</strong> -{" "}
            {profile.introduction}
          </p>
          <p>{profile.interests}</p>
          <p>
            Building <strong>{profile.currentProjects[0]}</strong>,{" "}
            <strong>{profile.currentProjects[1]}</strong>, and whatever&apos;s
            next.
          </p>
        </div>
        <p className="desktop-bio">
          <strong>{profile.introductionTitle}</strong> {profile.introduction}
        </p>
        <ul className="desktop-bio">
          <li>{profile.interests}</li>
          <li>{profile.philosophy}</li>
          <li>
            Building <strong>{profile.currentProjects[0]}</strong>,{" "}
            <strong>{profile.currentProjects[1]}</strong>, and whatever
            curiosity leads me to next.
          </li>
        </ul>
        <div className="contact-actions">
          <BookingLink href={profile.bookingUrl} />
          <a className="small-button tactile-button" href={profile.contactUrl}>
            <Icon name="mail" />
            <span className="label-long">Send an email</span>
            <span className="label-short">Email</span>
          </a>
          {/* Phones: Resume joins the call buttons (desktop has it with the socials). */}
          <span className="mobile-resume">
            <ResumeButton onClick={onOpenResume} />
          </span>
        </div>
        <div className="socials">
          <h2>
            Here are my <span>socials</span>
          </h2>
          <div className="social-links">
            {socials.map((social) => (
              <SocialHoverCard key={social.name} social={social} />
            ))}
            <ResumeButton onClick={onOpenResume} />
          </div>
        </div>
      </section>
    </>
  );
}
