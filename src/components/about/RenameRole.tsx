import { useEffect, useState } from "react";

type Phase = "typing" | "resting" | "selected";

const typeMs = 75;
const restMs = 2600;
const selectedMs = 700;

/**
 * A role that renames itself the way a file does in the Finder: the word
 * sits with a caret after it, gets selected in system blue, and the next one
 * is typed over the selection a letter at a time.
 */
export function RenameRole({ roles }: { roles: string[] }) {
  const [index, setIndex] = useState(0);
  const [typed, setTyped] = useState(roles[0].length);
  const [phase, setPhase] = useState<Phase>("resting");
  const [still] = useState(
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  );
  const role = roles[index];

  useEffect(() => {
    if (still) return;
    let timer: number;
    if (phase === "typing") {
      timer = window.setTimeout(() => {
        if (typed < role.length) setTyped(typed + 1);
        else setPhase("resting");
      }, typeMs);
    } else if (phase === "resting") {
      timer = window.setTimeout(() => setPhase("selected"), restMs);
    } else {
      timer = window.setTimeout(() => {
        setIndex((index + 1) % roles.length);
        setTyped(0);
        setPhase("typing");
      }, selectedMs);
    }
    return () => window.clearTimeout(timer);
  }, [still, phase, typed, role, index, roles.length]);

  return (
    <>
      <span className="sr-only">{roles.join(", ")}</span>
      <span className="me-rename" data-phase={phase} aria-hidden="true">
        <span className="me-rename-text">{role.slice(0, typed)}</span>
        <span className="me-rename-caret" />
      </span>
    </>
  );
}
