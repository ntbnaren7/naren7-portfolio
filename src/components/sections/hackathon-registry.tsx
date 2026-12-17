import type { ComponentType } from "react";
import { HackathonBento } from "./HackathonBento";

/** Hackathon designs, keyed by their design-lab value. */
export const customDesigns: Record<
  string,
  ComponentType<{ onOpen: (index: number) => void }>
> = {
  cells: HackathonBento,
  rank: (props) => <HackathonBento {...props} rank />,
};
