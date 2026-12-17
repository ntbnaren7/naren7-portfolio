import { useEffect, useState } from "react";
import "../../styles/github-card.css";
import { profile } from "../../data/portfolio";
import { timeoutSignal } from "../../lib/timeout-signal";
import { Icon } from "../ui/Icon";
import { Star } from "lucide-react";

type Repo = {
  name: string;
  html_url: string;
  description: string | null;
  language: string | null;
  stargazers_count: number;
  pushed_at: string;
  fork: boolean;
};

const username = profile.githubUrl.split("/").pop();
const shown = 4;
// Only these repositories are shown, in this order.
const featured = ["coldproof", "attest", "breakin", "nothing-x-mac"];
const updated = new Intl.DateTimeFormat("en", {
  month: "short",
  day: "numeric",
});
const languageColors: Record<string, string> = {
  TypeScript: "#3178c6",
  JavaScript: "#f1e05a",
  Python: "#3572a5",
  HTML: "#e34c26",
  CSS: "#563d7c",
  Java: "#b07219",
  Dart: "#00b4ab",
};

/**
 * The fourth project cell: GitHub's own repository list in miniature (name,
 * visibility, description, language, stars, last push), pulled live from the
 * public API, with a button to the profile. If the API is unreachable the list
 * is left empty rather than shown stale.
 */
export function GitHubCard({ mac = false }: { mac?: boolean }) {
  const [repos, setRepos] = useState<Repo[] | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    fetch(
      `https://api.github.com/users/${username}/repos?sort=pushed&per_page=30&type=owner`,
      { signal: timeoutSignal(8000, controller.signal) },
    )
      .then((response) => (response.ok ? response.json() : Promise.reject()))
      .then((data: Repo[]) =>
        setRepos(
          featured.flatMap((name) => data.filter((repo) => repo.name === name)),
        ),
      )
      .catch(() => {});
    return () => controller.abort();
  }, []);

  return (
    <article className={mac ? "pj-mac gh-mac" : "gh-card"}>
      {mac && (
        <div className="pj-mac-bar">
          <div className="pj-mac-lights" aria-hidden="true">
            <i className="pj-light pj-light-red" />
            <i className="pj-light pj-light-yellow" />
            <i className="pj-light pj-light-green" />
          </div>
          <span className="pj-mac-title">GitHub</span>
        </div>
      )}
      <div className="gh-panel">
        <div className="gh-bar">
          <span className="gh-bar-title">
            <Icon name="github" size={16} />
            Repositories
          </span>
          <a
            href={`${profile.githubUrl}?tab=repositories`}
            target="_blank"
            rel="noreferrer"
          >
            {username}
          </a>
        </div>
        <ul className="gh-repos">
          {(repos ?? Array.from({ length: shown }, () => null)).map(
            (repo, index) =>
              repo ? (
                <li key={repo.name}>
                  <div className="gh-repo-top">
                    <a href={repo.html_url} target="_blank" rel="noreferrer">
                      {repo.name}
                    </a>
                    <span className="gh-public">Public</span>
                  </div>
                  {repo.description && <p>{repo.description}</p>}
                  <div className="gh-repo-meta">
                    {repo.language && (
                      <span>
                        <i
                          style={{
                            background:
                              languageColors[repo.language] ?? "#8b949e",
                          }}
                        />
                        {repo.language}
                      </span>
                    )}
                    {repo.stargazers_count > 0 && (
                      <span>
                        <Star size={12} aria-hidden="true" />
                        {repo.stargazers_count}
                      </span>
                    )}
                    <span>
                      Updated {updated.format(new Date(repo.pushed_at))}
                    </span>
                  </div>
                </li>
              ) : (
                <li key={index} className="gh-skeleton" aria-hidden="true" />
              ),
          )}
        </ul>
        <div className="gh-foot">
          <span className="gh-note">
            {repos ? `Selected public repositories` : "Public repositories"}
          </span>
          <a
            className="gh-button"
            href={profile.githubUrl}
            target="_blank"
            rel="noreferrer"
          >
            View my GitHub <Icon name="arrow-up-right" size={12} />
          </a>
        </div>
      </div>
    </article>
  );
}
