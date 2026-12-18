import { type MouseEvent, type ReactNode, useEffect, useState } from "react";
import { ArrowUpRight, ChevronDown, Eye } from "lucide-react";
import { MadlyCard } from "./MadlyCard";
import { blogEditorial } from "../../data/blog-editorial";
import { blogs, profile } from "../../data/portfolio";
import "../../styles/reader.css";

type Post = {
  slug: string;
  title: string;
  description: string;
  date: string;
  readingTime: string;
  tags: string[];
};

type Editorial = {
  cover: string;
  coverAlt: string;
  resources: {
    source: string;
    title: string;
    description: string;
    url: string;
  }[];
};

type BlogEntry = (typeof blogs)[number];

/**
 * The posts to suggest after this one, worked out from the tags: "similar"
 * shares at least one tag (most shared first, then newest), "other" is the
 * rest, newest first. Either list can be empty, and then its section isn't
 * drawn, so a new post slots in without any wiring.
 */
function relatedPosts(post: Post) {
  const time = (entry: BlogEntry) => Date.parse(entry.date) || 0;
  const scored = blogs
    .filter((entry) => entry.slug !== post.slug)
    .map((entry) => ({
      entry,
      shared: entry.tags.filter((tag) => post.tags.includes(tag)).length,
    }));
  const similar = scored
    .filter(({ shared }) => shared > 0)
    .sort((a, b) => b.shared - a.shared || time(b.entry) - time(a.entry))
    .map(({ entry }) => entry);
  const other = scored
    .filter(({ shared }) => shared === 0)
    .map(({ entry }) => entry)
    .sort((a, b) => time(b) - time(a));
  return { similar, other };
}

function PostShelf({ title, posts }: { title: string; posts: BlogEntry[] }) {
  if (posts.length === 0) return null;
  const id = `reader-shelf-${title.toLowerCase().replace(/\W+/g, "-")}`;
  return (
    <section className="reader-shelf" aria-labelledby={id}>
      <h2 id={id}>{title}</h2>
      <ul>
        {posts.map((entry) => {
          const art = blogEditorial[entry.slug];
          return (
            <li key={entry.slug}>
              <a href={entry.url}>
                {art && (
                  <img
                    src={art.cover}
                    alt=""
                    width={1280}
                    height={720}
                    loading="lazy"
                    decoding="async"
                  />
                )}
                <span className="reader-shelf-text">
                  <span className="reader-shelf-meta">
                    {entry.date} · {entry.readingTime}
                  </span>
                  <span className="reader-shelf-title">{entry.title}</span>
                  <span className="reader-shelf-dek">{entry.description}</span>
                </span>
              </a>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

export type ReaderHeading = { id: string; number: string; title: string };

/** Splits "01. Title" into its number and title, so the contents can set
 * the number apart. The words themselves are untouched. */
export function splitHeading(id: string, text: string): ReaderHeading {
  const match = text.match(/^(\d+)\.\s*(.*)$/s);
  return match
    ? { id, number: match[1], title: match[2] }
    : { id, number: "", title: text };
}

/** Prepares a post body for the reader without changing a word: each
 * section heading's "01." gets its own span, and lines of speech quoted in
 * the running text ("Okay, I think I'm someone.") are set in italics. */
export function prepareBody(html: string, underline: string[] = []) {
  const numbered = html.replace(
    /(<h2\b[^>]*>)\s*(\d+\.)\s*/g,
    '$1<span class="reader-num">$2</span> ',
  );
  const doc = new DOMParser().parseFromString(
    `<body>${numbered}</body>`,
    "text/html",
  );
  const speech = /"[^"]+"|\u201c[^\u201d]+\u201d/g;
  for (const paragraph of doc.body.querySelectorAll(
    ":scope > p:not([class])",
  )) {
    const walker = doc.createTreeWalker(paragraph, NodeFilter.SHOW_TEXT);
    const texts: Text[] = [];
    while (walker.nextNode()) texts.push(walker.currentNode as Text);
    for (const text of texts) {
      const value = text.nodeValue ?? "";
      if (!speech.test(value)) continue;
      speech.lastIndex = 0;
      const parts = doc.createDocumentFragment();
      let last = 0;
      for (const match of value.matchAll(speech)) {
        parts.append(value.slice(last, match.index));
        const said = doc.createElement("em");
        said.className = "reader-said";
        said.textContent = match[0];
        parts.append(said);
        last = match.index + match[0].length;
      }
      parts.append(value.slice(last));
      text.replaceWith(parts);
    }
  }
  // Phrases the post wants drawn over in blue, wrapped where they appear.
  for (const phrase of underline) {
    const walker = doc.createTreeWalker(doc.body, NodeFilter.SHOW_TEXT);
    while (walker.nextNode()) {
      const text = walker.currentNode as Text;
      const at = (text.nodeValue ?? "").indexOf(phrase);
      if (at < 0) continue;
      const mark = doc.createElement("span");
      mark.className = "reader-scribble";
      text.splitText(at).splitText(phrase.length);
      const target = text.nextSibling as Text;
      target.replaceWith(mark);
      mark.append(target);
      // Carry on after the wrapped words, not inside them.
      walker.currentNode = target;
    }
  }
  return doc.body.innerHTML;
}

function Seal() {
  return (
    <svg
      className="reader-seal"
      viewBox="0 0 24 24"
      role="img"
      aria-label="Verified"
    >
      <defs>
        <linearGradient id="reader-seal-gel" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#7cb4ff" />
          <stop offset="0.5" stopColor="#3b82f6" />
          <stop offset="0.52" stopColor="#1f6af0" />
          <stop offset="1" stopColor="#3f8cff" />
        </linearGradient>
      </defs>
      <polygon
        points={sealPoints}
        fill="url(#reader-seal-gel)"
        stroke="url(#reader-seal-gel)"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <path
        d="M7.6 12.3l3 3 5.8-6.2"
        fill="none"
        stroke="#fff"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

const sealPoints = Array.from({ length: 24 }, (_, point) => {
  const angle = (point / 24) * Math.PI * 2 - Math.PI / 2;
  const radius = point % 2 ? 9.1 : 10.6;
  return `${(12 + Math.cos(angle) * radius).toFixed(2)},${(12 + Math.sin(angle) * radius).toFixed(2)}`;
}).join(" ");

/** Which section is being read: the one whose heading most recently passed
 * a third of the way down the screen. */
function useActiveSection(headings: ReaderHeading[]) {
  const [active, setActive] = useState(headings[0]?.id ?? "");

  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      let current = headings[0]?.id ?? "";
      for (const { id } of headings) {
        const heading = document.getElementById(id);
        if (heading && heading.getBoundingClientRect().top < innerHeight / 3)
          current = id;
      }
      setActive(current);
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    addEventListener("scroll", schedule, { passive: true });
    addEventListener("resize", schedule);
    return () => {
      cancelAnimationFrame(frame);
      removeEventListener("scroll", schedule);
      removeEventListener("resize", schedule);
    };
  }, [headings]);

  return active;
}

/**
 * Once "On this page" has finished opening, scrolls just far enough that the
 * whole list is on screen (above the dock), if it isn't already.
 */
function revealOutline(button: HTMLElement) {
  const nav = button.closest("nav");
  const panel = button.nextElementSibling;
  if (!nav || !panel) return;
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let done = false;
  const scroll = () => {
    if (done) return;
    done = true;
    panel.removeEventListener("transitionend", onEnd);
    nav.scrollIntoView({
      block: "nearest",
      behavior: reduce ? "auto" : "smooth",
    });
  };
  const onEnd = (event: Event) => {
    if ((event as TransitionEvent).propertyName === "grid-template-rows")
      scroll();
  };
  panel.addEventListener("transitionend", onEnd);
  window.setTimeout(scroll, reduce ? 0 : 480);
}

/** A blog post: tags, serif title and subtitle, byline and cover, then the
 * text, all flush left across the column, ornaments between sections. */
export function Reader({
  post,
  editorial,
  body,
  headings,
  likeButton,
  likeStatus,
  onJump,
  readers,
}: {
  post: Post;
  editorial?: Editorial;
  body: string;
  headings: ReaderHeading[];
  likeButton: ReactNode;
  likeStatus: string;
  onJump: (event: MouseEvent<HTMLAnchorElement>, id: string) => void;
  /** How many people have read this post, once known. */
  readers?: number;
}) {
  const [outlineOpen, setOutlineOpen] = useState(false);
  const active = useActiveSection(headings);
  const { similar, other } = relatedPosts(post);

  return (
    <article className="reader">
      <header className="blog-post-header reader-head">
        <p className="reader-kicker">
          {post.tags.map((tag) => (
            <span key={tag} className="reader-tag">
              {tag}
            </span>
          ))}
        </p>
        <h1 className="reader-title">{post.title}</h1>
        <p className="reader-dek">{post.description}</p>
        <div className="reader-byline">
          <div className="reader-byline-who">
            <img
              className="reader-avatar"
              src={profile.avatar}
              alt=""
              width={40}
              height={40}
            />
            <div className="reader-byline-text">
              <span className="reader-author">
                Naren
                <Seal />
              </span>
              <span className="reader-when">{post.readingTime}</span>
            </div>
          </div>
          <time className="reader-date">{post.date}</time>
          {readers !== undefined && readers > 0 && (
            <p className="reader-readers">
              <Eye size={15} aria-hidden="true" />
              Read by {readers.toLocaleString("en-US")}{" "}
              {readers === 1 ? "person" : "people"}
            </p>
          )}
        </div>
        {editorial && (
          <figure className="reader-cover">
            <img
              src={editorial.cover}
              alt={editorial.coverAlt}
              width={1280}
              height={720}
              fetchPriority="high"
            />
          </figure>
        )}
      </header>

      <div className="reader-main">
        {headings.length > 0 && (
          <nav className="reader-outline" aria-label="On this page">
            <button
              type="button"
              aria-controls="reader-outline-links"
              aria-expanded={outlineOpen}
              onClick={(event) => {
                const opening = !outlineOpen;
                setOutlineOpen(opening);
                if (opening) revealOutline(event.currentTarget);
              }}
            >
              <span>On this page</span>
              <ChevronDown size={15} aria-hidden="true" />
            </button>
            <div
              id="reader-outline-links"
              className="reader-outline-panel"
              inert={!outlineOpen}
            >
              <div>
                <ol>
                  {headings.map(({ id, number, title }) => (
                    <li key={id} data-active={id === active || undefined}>
                      <a href={`#${id}`} onClick={(event) => onJump(event, id)}>
                        {number && (
                          <span className="reader-toc-num">{number}</span>
                        )}
                        <span>{title}</span>
                      </a>
                    </li>
                  ))}
                </ol>
              </div>
            </div>
          </nav>
        )}

        {/* Article fragments are checked-in markup from Naren's published posts. */}
        <div
          className="blog-post-body reader-body"
          dangerouslySetInnerHTML={{ __html: body }}
        />
      </div>

      {editorial && editorial.resources.length > 0 && (
        <section
          className="reader-resources"
          aria-labelledby="reader-resources-heading"
        >
          <h2 id="reader-resources-heading">Further reading</h2>
          <ul>
            {editorial.resources.map((resource) => (
              <li key={resource.url}>
                <a href={resource.url} target="_blank" rel="noreferrer">
                  <span className="reader-resource-source">
                    {resource.source}
                  </span>
                  <span className="reader-resource-title">
                    {resource.title}
                  </span>
                  <span className="reader-resource-text">
                    {resource.description}
                  </span>
                  <ArrowUpRight size={16} aria-hidden="true" />
                </a>
              </li>
            ))}
          </ul>
        </section>
      )}

      <footer className="blog-post-footer reader-foot">
        <p className="reader-foot-ask">Loved what you just read?</p>
        <div className="reader-foot-like blog-like-action">
          {likeButton}
          {likeStatus && (
            <span className="blog-like-status" role="status">
              {likeStatus}
            </span>
          )}
        </div>
      </footer>
      <PostShelf title="Similar blogs" posts={similar} />
      <PostShelf title="Read other blogs" posts={other} />
      <MadlyCard slug={post.slug} />
    </article>
  );
}
