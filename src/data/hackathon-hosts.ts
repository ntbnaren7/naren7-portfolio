// The organisers and sponsors behind the hackathons, shown as a moving strip
// above the list. Each has its official logo, taken from the company's own site
// (files in /images/hackathons/hosts/), shown in its own colours on a light plate. Cerebral Valley only publishes its icon mark, so its name is set
// beside it. A host with no `logo` falls back to its name as a wordmark.
export type HackathonHost = {
  name: string;
  logo?: string;
  /** Set the name beside the logo, for marks that are only an icon. */
  showName?: boolean;
  /** The logo's height in px, to balance wide and square marks. */
  height?: number;
  /** The file is white only; show it in black on the strip's light plates. */
  whiteOnly?: boolean;
};

export const hackathonHosts: HackathonHost[] = [
  { name: "Stripe", logo: "/images/hackathons/hosts/stripe.svg", height: 24 },
  {
    name: "The Product Folks",
    logo: "/images/hackathons/hosts/product-folks.webp",
    whiteOnly: true,
    height: 34,
  },
  {
    name: "Cerebral Valley",
    logo: "/images/hackathons/hosts/cerebral-valley.svg",
    showName: true,
    whiteOnly: true,
    height: 24,
  },
  {
    name: "DeepMind",
    logo: "/images/hackathons/hosts/deepmind.svg",
    height: 22,
  },
  {
    name: "Cashfree",
    logo: "/images/hackathons/hosts/cashfree.svg",
    height: 20,
  },
  { name: "Sarvam", logo: "/images/hackathons/hosts/sarvam.svg", height: 17 },
  {
    name: "Amazon ML Challenge",
    logo: "/images/hackathons/hosts/amazon.svg",
    height: 24,
  },
  {
    name: "LTTS TECHgium",
    logo: "/images/hackathons/hosts/ltts.svg",
    height: 24,
  },
];
