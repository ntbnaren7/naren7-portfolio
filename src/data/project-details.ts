// What each project's details window says: one headline and a few precise
// points, in the same voice as the Experience section. Keyed by the project's
// name in portfolio.ts. `stack` uses icon names from the Skills section so each
// shows with its icon; echo's is a placeholder to confirm.
export type ProjectDetail = {
  headline: string;
  points: string[];
  stack: { name: string; icon: string }[];
  /** The project's own logo image, if it has one. */
  logo?: string;
  /** Otherwise a monogram tile: its letters, colours and typeface. A stand-in
   *  until a real logo is supplied. */
  mark?: { text: string; background: string; color: string; serif?: boolean };
};

export const projectDetails: Record<string, ProjectDetail> = {
  Scribe: {
    headline:
      "Turns a brand’s website into ready-to-post campaigns. 100+ users in the first five hours.",
    points: [
      "Launched as a full-stack AI SaaS: Next.js, Supabase and serverless APIs.",
      "Earned INR 10,000+ in its first five hours live.",
      "Reads a website, pulls out the brand, and writes for every platform.",
      "Runs four LLM providers behind one resilient pipeline.",
    ],
    stack: [
      { name: "Next.js", icon: "next" },
      { name: "TypeScript", icon: "typescript" },
      { name: "Python", icon: "python" },
      { name: "Gemini", icon: "gemini" },
      { name: "Tailwind CSS", icon: "tailwind" },
      { name: "Supabase", icon: "supabase" },
    ],
    mark: { text: "s", background: "#0b89e2", color: "#fff" },
  },
  Invariant: {
    headline: "Finds payment mismatches and automates the recovery.",
    points: [
      "Detects discrepancies between what was charged and what was paid.",
      "Reconciles transactions automatically, as they come in.",
      "Starts the recovery workflow without a person in the loop.",
      "Open source, on a Python and FastAPI core with Razorpay.",
    ],
    stack: [
      { name: "Python", icon: "python" },
      { name: "FastAPI", icon: "fastapi" },
      { name: "PostgreSQL", icon: "postgresql" },
      { name: "SQLAlchemy", icon: "sqlalchemy" },
      { name: "Pydantic", icon: "pydantic" },
      { name: "Razorpay", icon: "razorpay" },
    ],
    mark: { text: "i", background: "#050506", color: "#f5f5f7" },
  },
  ECHO: {
    headline:
      "Hearing intelligence that helps people understand, experience and care for their hearing.",
    points: [
      "Helps people understand how well they hear, in a few minutes.",
      "Lets them experience their hearing, not just read a number.",
      "Keeps caring over time, beyond a one-off screening.",
      "Open for the first listeners to join.",
    ],
    stack: [
      { name: "Python", icon: "python" },
      { name: "PyTorch", icon: "pytorch" },
      { name: "scikit-learn", icon: "scikit-learn" },
      { name: "NumPy", icon: "numpy" },
    ],
    logo: "/images/experience/echo-logo.webp",
  },
};
