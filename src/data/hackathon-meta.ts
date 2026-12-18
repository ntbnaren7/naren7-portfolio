// What the hackathons section says about each event beyond its name: who ran it
// (a host in hackathon-hosts.ts, for its logo), the city, the year where it is
// known, and one line on the result. Keyed by the event's name in
// hackathons.ts. Results are worded from the data there, never invented.
export type HackathonMeta = {
  host?: string;
  /** A second organiser, shown beside the host. */
  partner?: string;
  city: string;
  /** The college or venue, where the event has no host logo to show. */
  venue?: string;
  /** Logo height in the bento's small tiles, to balance wide and narrow marks. */
  markHeight?: number;
  when?: string;
  result: string;
  /** How the result is grouped in the proof line and the medals. */
  kind: "win" | "runner-up" | "top" | "finalist" | "built";
};

export const hackathonMeta: Record<string, HackathonMeta> = {
  "Stripe × The Product Folks: Make It Count": {
    host: "Stripe",
    partner: "The Product Folks",
    city: "Chennai",
    when: "Dec 2026",
    result: "Built ColdProof, with 690 automated tests.",
    kind: "built",
  },
  "Cerebral Valley × DeepMind Hackathon": {
    host: "Cerebral Valley",
    partner: "DeepMind",
    markHeight: 20,
    city: "Bangalore",
    result: "Built Conclave, four AI stakeholders in a live design review.",
    kind: "built",
  },
  "Cashfree × Sarvam AI Buildathon": {
    host: "Cashfree",
    partner: "Sarvam",
    markHeight: 12,
    city: "Bengaluru",
    result: "Built Attest, a collections desk in four Indian languages.",
    kind: "built",
  },
  "Amazon ML Challenge 2025": {
    host: "Amazon ML Challenge",
    city: "Online",
    result: "Rank #816 of 80,000+, first on campus.",
    kind: "top",
  },
  "LTTS TECHgium 9th Edition": {
    host: "LTTS TECHgium",
    city: "Virtual",
    result:
      "Reached the virtual proof-of-concept round, the pre-finale before the LTTS grand finale.",
    kind: "finalist",
  },
  "SaaSathoN'26": {
    city: "Chennai",
    venue: "SSN, Chennai",
    result: "Won first place with Scribe.",
    kind: "win",
  },
  "Auristra'26": {
    city: "Villupuram",
    venue: "Takshashila Univ.",
    result: "Won first place with DriveOS.",
    kind: "win",
  },
  "Hackcelerate'26": {
    city: "Chennai",
    venue: "SRM Ramapuram",
    result: "First runner-up.",
    kind: "runner-up",
  },
};
