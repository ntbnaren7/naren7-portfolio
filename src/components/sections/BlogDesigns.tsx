import { useState } from "react";
import { ArrowUpRight, ChevronLeft, ChevronRight, Heart } from "lucide-react";
import type { blogs } from "../../data/portfolio";
import "../../styles/projects-showcase.css";
import "../../styles/blog-designs.css";

export type Post = (typeof blogs)[number];
export type DesignProps = {
  posts: Post[];
  likes: Record<string, { count: number } | undefined>;
};

const cover = (post: Post) => `/images/blogs/${post.slug}/cover.webp`;

function Meta({ post, likes }: { post: Post; likes: DesignProps["likes"] }) {
  const count = likes[post.slug]?.count ?? 0;
  return (
    <span className="bd-meta">
      {post.date}
      <i />
      {post.readingTime}
      <i />
      <span className="bd-likes">
        <Heart size={12} aria-hidden="true" />
        {count}
        <span className="sr-only"> likes</span>
      </span>
    </span>
  );
}

function Tags({ post }: { post: Post }) {
  return (
    <span className="bd-tags">
      {post.tags.map((tag) => (
        <span key={tag}>{tag}</span>
      ))}
    </span>
  );
}

function Lights({ title }: { title: string }) {
  return (
    <div className="bd-bar">
      <div className="pj-mac-lights" aria-hidden="true">
        <i className="pj-light pj-light-red" />
        <i className="pj-light pj-light-yellow" />
        <i className="pj-light pj-light-green" />
      </div>
      <span>{title}</span>
    </div>
  );
}

/** 1 · Mail: the posts as an inbox, the hovered row picked out in blue. */
export function BlogMail({ posts, likes }: DesignProps) {
  return (
    <div className="bd-win">
      <Lights title="Blogs" />
      <ul className="bd-mail">
        {posts.map((post) => (
          <li key={post.slug}>
            <a href={post.url}>
              <i className="bd-dot" aria-hidden="true" />
              <span className="bd-mail-main">
                <strong>{post.title}</strong>
                <span>{post.description}</span>
                <Tags post={post} />
              </span>
              <Meta post={post} likes={likes} />
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** 2 · Covers: each post's cover in a silver bezel, then its title and meta. */
export function BlogCovers({ posts, likes }: DesignProps) {
  return (
    <ul className="bd-covers" data-count={posts.length}>
      {posts.map((post) => (
        <li key={post.slug}>
          <a href={post.url}>
            <span className="bd-frame">
              <img src={cover(post)} alt="" loading="lazy" decoding="async" />
            </span>
            <strong>{post.title}</strong>
            <Meta post={post} likes={likes} />
            <Tags post={post} />
          </a>
        </li>
      ))}
    </ul>
  );
}

/** 3 · Notes: a list on the left, the picked post previewed on the right. */
export function BlogNotes({ posts, likes }: DesignProps) {
  const [active, setActive] = useState(0);
  const post = posts[Math.min(active, posts.length - 1)];
  return (
    <div className="bd-win">
      <Lights title="Blogs" />
      <div className="bd-notes">
        <ul>
          {posts.map((item, index) => (
            <li key={item.slug}>
              <button
                type="button"
                aria-pressed={index === active}
                onClick={() => setActive(index)}
                onPointerEnter={() => setActive(index)}
                onFocus={() => setActive(index)}
              >
                <strong>{item.title}</strong>
                <span>{item.date}</span>
              </button>
            </li>
          ))}
        </ul>
        <article>
          <span className="bd-frame">
            <img src={cover(post)} alt="" decoding="async" />
          </span>
          <h3>{post.title}</h3>
          <p>{post.description}</p>
          <Meta post={post} likes={likes} />
          <a className="pj-visit bd-read" href={post.url}>
            Read post
            <ArrowUpRight size={15} strokeWidth={2.2} aria-hidden="true" />
          </a>
        </article>
      </div>
    </div>
  );
}

/** 4 · Cover Flow: the covers on a turntable, the front one facing you. */
export function BlogFlow({ posts, likes }: DesignProps) {
  const [active, setActive] = useState(0);
  const post = posts[active];
  const go = (step: number) =>
    setActive((value) => (value + step + posts.length) % posts.length);
  return (
    <div className="bd-flow">
      <div className="bd-stage">
        {posts.map((item, index) => {
          const offset = index - active;
          const side = Math.sign(offset);
          return (
            <a
              key={item.slug}
              className="bd-flow-item"
              href={offset === 0 ? item.url : undefined}
              aria-label={item.title}
              aria-current={offset === 0 || undefined}
              tabIndex={offset === 0 ? 0 : -1}
              style={{
                transform: `translateX(${offset * 58}%) translateZ(${-Math.abs(offset) * 120}px) rotateY(${-side * 52}deg)`,
                zIndex: 10 - Math.abs(offset),
              }}
              onClick={(event) => {
                if (offset !== 0) {
                  event.preventDefault();
                  setActive(index);
                }
              }}
            >
              <img src={cover(item)} alt="" loading="lazy" decoding="async" />
            </a>
          );
        })}
      </div>
      <div className="bd-flow-info">
        <button type="button" aria-label="Previous post" onClick={() => go(-1)}>
          <ChevronLeft size={18} />
        </button>
        <a href={post.url}>
          <strong>{post.title}</strong>
          <Meta post={post} likes={likes} />
        </a>
        <button type="button" aria-label="Next post" onClick={() => go(1)}>
          <ChevronRight size={18} />
        </button>
      </div>
    </div>
  );
}

/** 5 · Contents: a book's table of contents, dotted leaders and all. */
export function BlogContents({ posts, likes }: DesignProps) {
  return (
    <ol className="bd-toc">
      {posts.map((post, index) => (
        <li key={post.slug}>
          <a href={post.url}>
            <span className="bd-toc-line">
              <small>{String(index + 1).padStart(2, "0")}</small>
              <strong>{post.title}</strong>
              <i aria-hidden="true" />
              <ArrowUpRight size={18} aria-hidden="true" />
            </span>
            <span className="bd-toc-sub">{post.description}</span>
            <Meta post={post} likes={likes} />
          </a>
        </li>
      ))}
    </ol>
  );
}

export const blogDesigns: Record<
  string,
  (props: DesignProps) => React.JSX.Element
> = {
  mail: BlogMail,
  covers: BlogCovers,
  notes: BlogNotes,
  flow: BlogFlow,
  contents: BlogContents,
};
