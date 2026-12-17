import { useEffect, useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { profile } from "../../data/portfolio";
import "../../styles/site-footer.css";

const columns = [
  {
    title: "Pages",
    links: [
      ["Experience", "#experience"],
      ["Projects", "#projects"],
      ["Hackathons", "#hackathons"],
      ["Skills", "#skills"],
      ["Blogs", "/blogs/"],
    ],
  },
  {
    title: "Elsewhere",
    links: [
      ["GitHub", profile.githubUrl],
      ["LinkedIn", "https://www.linkedin.com/in/naren-tech/"],
      ["X", "https://x.com/ntbnaren7"],
    ],
  },
  {
    title: "Reach me",
    links: [
      ["Email", profile.contactUrl],
      ["Book a call", profile.bookingUrl],
      ["Resume", "/resume/"],
    ],
  },
] as const;

const madurai = () =>
  new Date().toLocaleTimeString("en-GB", {
    timeZone: "Asia/Kolkata",
    hour: "2-digit",
    minute: "2-digit",
  });

/**
 * The desktop footer: a sign-off and a blue key on the left, a small sitemap
 * on the right, then the name set huge and fading into the page, with the
 * local time in Madurai underneath.
 */
export function SiteFooter() {
  const [time, setTime] = useState(madurai);
  useEffect(() => {
    const timer = window.setInterval(() => setTime(madurai()), 15000);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <div className="sf">
      <div className="sf-main">
        <div className="sf-say">
          <p>
            Built in Madurai,
            <br />
            open to work worth doing.
          </p>
          <a className="sf-key" href={profile.contactUrl}>
            Say hello
            <ArrowUpRight size={15} strokeWidth={2.2} aria-hidden="true" />
          </a>
        </div>
        <nav className="sf-cols" aria-label="Footer">
          {columns.map((column) => (
            <div key={column.title}>
              <h3>{column.title}</h3>
              <ul>
                {column.links.map(([label, href]) => (
                  <li key={label}>
                    <a
                      href={href}
                      {...(href.startsWith("http")
                        ? { target: "_blank", rel: "noreferrer" }
                        : {})}
                    >
                      {label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>
      </div>
      <div className="sf-mark" aria-hidden="true">
        naren7
      </div>
      <div className="sf-base">
        <span>© {new Date().getFullYear()} naren7</span>
        <span>Madurai · {time} IST</span>
      </div>
    </div>
  );
}
