export const profile = {
  avatar: "/images/profiles/naren-avatar.webp",
  // The invite link to the madly. Discord server (same as madly.ts).
  madlyUrl: "https://discord.gg/GZuZFemMGC",
  bookingUrl: "https://calendly.com/a-naren1308",
  contactUrl: "mailto:community.naren1308@gmail.com",
  githubUrl: "https://github.com/ntbnaren7",
  blogUrl: "/blogs/",
  quoteAuthor: "Franz Kafka",
};

export const sections = [
  { id: "experience", label: "Experience" },
  { id: "projects", label: "Projects" },
  { id: "hackathons", label: "Hackathons" },
  { id: "skills", label: "Skills" },
  { id: "blogs", label: "Blogs" },
  { id: "highlights", label: "Highlights" },
];

export { default as blogs } from "./blog-posts.json";

export const experiences = [
  {
    id: "hyle-global",
    title: "Hyle Global",
    role: "Founding Engineer",
    date: "Jun 2026 - Present",
    location: "Remote · Chennai",
    image: "/images/experience/hyle-global-logo.png",
  },
  {
    id: "dci",
    title: "Dot Com Infoway (DCI)",
    role: "AI Engineer Intern",
    date: "Jan 2026 - Jun 2026",
    location: "Hybrid · Madurai",
    image: "/images/experience/dot-com-infoway-logo.png",
  },
  {
    id: "echo",
    title: "echo",
    role: "Cofounder and Forward Deployed CEO",
    date: "Feb 2025 - Jan 2026",
    location: "Hybrid · Hyderabad",
    image: "/images/experience/echo-logo.webp",
  },
];
export { socials } from "./socials";

export const projects = [
  {
    name: "Scribe",
    status: "Building",
    directLink: true,
    linkLabel: "Visit Scribe",
    image: "/images/projects/scribe/interface-preview.webp",
    hoverImage: "/images/projects/scribe/hover-background.webp",
    description:
      "An AI-powered creative engine that turns brand websites into intelligent, ready-to-publish marketing campaigns.",
    technologies: ["next", "typescript", "python", "gemini", "tailwind"],
    url: "https://www.usescribe.in/",
  },
  {
    name: "Invariant",
    status: "Live",
    directLink: true,
    image: "/images/projects/invariant/interface-preview.webp",
    hoverImage: "/images/projects/invariant/hover-background.webp",
    description:
      "An open-source financial intelligence engine that detects payment discrepancies, reconciles transactions, and automates recovery workflows.",
    technologies: [
      "python",
      "fastapi",
      "postgresql",
      "sqlalchemy",
      "pydantic",
      "razorpay",
    ],
    url: "https://financial-control-engine-fce.vercel.app/",
  },
  {
    name: "ECHO",
    status: "Building",
    directLink: true,
    hoverLabel: "Join the first listeners",
    image: "/images/projects/echo/interface-preview.webp",
    hoverImage: "/images/projects/echo/hover-background.webp",
    description:
      "A hearing intelligence product that helps people understand, experience, and care for their hearing.",
    technologies: [],
    url: "https://withecho.in/",
  },
];
