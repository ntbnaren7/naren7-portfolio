import type { ReactNode } from "react";

export function SectionHeading({
  children,
  trailing,
}: {
  children: ReactNode;
  trailing?: ReactNode;
}) {
  return (
    <div className="section-heading">
      <h2>{children}</h2>
      {trailing}
    </div>
  );
}
