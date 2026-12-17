import type { CSSProperties } from "react";
import { brandColours } from "../../data/brand-colours";
import { skillGroups, type Skill } from "../../data/skills";
import { useRootData } from "../../hooks/useRootData";
import { Icon } from "../ui/Icon";
import "../../styles/skills-designs.css";

// Each logo's own colour. Marks that are plain black or white (Next.js,
// OpenAI, shadcn/ui, Express) have none, and stay neutral.
const logoColours: Record<string, string> = {
  ...brandColours,
  "c-c": "#5b9bd5",
  claude: "#d97757",
  docker: "#2496ed",
  firebase: "#ffa000",
  flutter: "#54c5f8",
  gsap: "#88ce02",
  "hugging-face": "#ffd21e",
  java: "#e76f00",
  javascript: "#f7df1e",
  linux: "#f5c211",
  mongodb: "#47a248",
  motion: "#0099ff",
  redis: "#dc382d",
  sql: "#4479a1",
};

// Where the lit patch sits in each row, as a share of the row's width: dead
// centre for every row, or a different spot per row.
const spots = {
  center: [50, 50, 50, 50, 50],
  scatter: [24, 68, 42, 82, 56],
};

function Items({ set, lit }: { set: Skill[]; lit?: boolean }) {
  return [0, 1].map((copy) => (
    <div className="sk-mq-set" key={copy}>
      {set.map((skill, i) => (
        <span
          className="sk-mq-item"
          data-plain={!skill[1] || undefined}
          key={`${skill[0]}-${i}`}
          style={
            lit && skill[1] && logoColours[skill[1]]
              ? ({ "--brand": logoColours[skill[1]] } as CSSProperties)
              : undefined
          }
        >
          {skill[1] && (
            <span className="sk-mq-mark">
              <Icon name={skill[1]} size={14} />
            </span>
          )}
          {skill[0]}
        </span>
      ))}
    </div>
  ));
}

/**
 * Skills marquee: one drifting row per family, each moving the opposite way to
 * the one above, like the hackathon hosts. The family names sit in a left
 * column behind a divider. Only a patch of each row is in colour: every skill
 * lights up in its own colours as it drifts through, then goes quiet again.
 * The patch is centred ("center") or sits somewhere different in each row
 * ("scatter"), chosen in the design lab.
 */
export function SkillsMarquee() {
  const design = useRootData("skills") === "scatter" ? "scatter" : "center";
  return (
    <div className="sk-marquee">
      {skillGroups.map((group, row) => {
        const reps = Math.max(1, Math.ceil(14 / group.items.length));
        const set = Array.from({ length: reps }, () => group.items).flat();
        const duration = { animationDuration: `${set.length * 3.2}s` };
        return (
          <div
            className="sk-mq-row"
            key={group.id}
            data-reverse={row % 2 === 1}
          >
            <h3>{group.name}</h3>
            <div
              className="sk-mq-lane"
              aria-hidden="true"
              style={{ "--spot": `${spots[design][row]}%` } as CSSProperties}
            >
              <div className="sk-mq-track" style={duration}>
                <Items set={set} />
              </div>
              <div className="sk-mq-lit">
                <div className="sk-mq-track" style={duration}>
                  <Items set={set} lit />
                </div>
              </div>
            </div>
            <ul className="sk-mq-sr">
              {group.items.map((skill) => (
                <li key={skill[0]}>{skill[0]}</li>
              ))}
            </ul>
          </div>
        );
      })}
    </div>
  );
}
