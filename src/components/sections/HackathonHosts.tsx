import { hackathonHosts, type HackathonHost } from "../../data/hackathon-hosts";
import "../../styles/hackathon-hosts.css";

function Host({ host }: { host: HackathonHost }) {
  if (host.logo) {
    return (
      <>
        <img
          className="hosts-logo"
          data-white-only={host.whiteOnly || undefined}
          src={host.logo}
          alt=""
          style={{ height: host.height ?? 22 }}
          loading="lazy"
          decoding="async"
        />
        {host.showName && <span className="hosts-name">{host.name}</span>}
      </>
    );
  }
  return <span className="hosts-word">{host.name}</span>;
}

/**
 * A strip of the organisers and sponsors behind the hackathons, moving
 * sideways in one row with the edges fading out. The set is repeated so the
 * loop has no seam; the repeat is hidden from screen readers, which get the
 * names once as a list. Hovering pauses it.
 */
export function HackathonHosts() {
  return (
    <div className="hosts" role="group" aria-label="Hackathons I have built at">
      <ul className="hosts-sr">
        {hackathonHosts.map((host) => (
          <li key={host.name}>{host.name}</li>
        ))}
      </ul>
      <div className="hosts-row" aria-hidden="true">
        <div className="hosts-track">
          {[0, 1].map((copy) => (
            <div className="hosts-set" key={copy}>
              {hackathonHosts.map((host) => (
                <span className="hosts-item" key={host.name}>
                  <Host host={host} />
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
