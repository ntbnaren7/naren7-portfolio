import { skillGroups, skillSymbols } from "../../data/skills";
import { Icon } from "../ui/Icon";
import "../../styles/skills-designs.css";

/**
 * Skills marquee: one drifting row per family, each moving the opposite way to the
 * one above, like the hackathon hosts. With `labels` the family names sit in a
 * left column behind a divider; without, the rows simply run in order.
 */
export function SkillsMarquee() {
  return (
    <div className="sk-marquee">
      {skillGroups.map((group, row) => {
        const reps = Math.max(1, Math.ceil(14 / group.items.length));
        const set = Array.from({ length: reps }, () => group.items).flat();
        return (
          <div
            className="sk-mq-row"
            key={group.id}
            data-reverse={row % 2 === 1}
          >
            <h3>{group.name}</h3>
            <div className="sk-mq-lane" aria-hidden="true">
              <div
                className="sk-mq-track"
                style={{ animationDuration: `${set.length * 3.2}s` }}
              >
                {[0, 1].map((copy) => (
                  <div className="sk-mq-set" key={copy}>
                    {set.map((skill, i) => (
                      <span className="sk-mq-item" key={`${skill[0]}-${i}`}>
                        <span className="sk-mq-mark">
                          {skill[1] ? (
                            <Icon name={skill[1]} size={14} />
                          ) : (
                            <b>{skillSymbols[skill[0]]}</b>
                          )}
                        </span>
                        {skill[0]}
                      </span>
                    ))}
                  </div>
                ))}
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
