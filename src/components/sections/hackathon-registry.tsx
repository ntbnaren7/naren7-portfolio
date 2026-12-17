import type { ComponentType } from "react";
import { HackathonBento } from "./HackathonBento";

/** Hackathon designs that replace the reel, keyed by their design-lab value. */
export const customDesigns: Record<
  string,
  ComponentType<{ onOpen: (index: number) => void }>
> = {
  bento: HackathonBento,
  split: (props) => <HackathonBento {...props} split />,
  cells: (props) => <HackathonBento {...props} split below="cells" />,
};
