import { ArrowUpRight, Heart } from "lucide-react";
import type { blogs } from "../../data/portfolio";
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

/** 1 · Bento: the latest post as a large cover tile, the rest beside it. */
export function BlogBento({ posts, likes }: DesignProps) {
  const [first, ...rest] = posts;
  return (
    <div className="bb" data-count={posts.length}>
      <a className="bb-big" href={first.url}>
        <img src={cover(first)} alt="" decoding="async" />
        <span className="bb-shade" />
        <span className="bb-kicker">Latest</span>
        <strong>{first.title}</strong>
        <Meta post={first} likes={likes} />
      </a>
      {rest.map((post) => (
        <a className="bb-tile" href={post.url} key={post.slug}>
          <span className="bb-thumb">
            <img src={cover(post)} alt="" loading="lazy" decoding="async" />
          </span>
          <strong>{post.title}</strong>
          <Meta post={post} likes={likes} />
        </a>
      ))}
    </div>
  );
}

/** 2 · Finder: each post a paper sheet in an icon view, named underneath. */
export function BlogFinder({ posts, likes }: DesignProps) {
  return (
    <div className="bf-win">
      <div className="bf-bar">
        <div className="pj-mac-lights" aria-hidden="true">
          <i className="pj-light pj-light-red" />
          <i className="pj-light pj-light-yellow" />
          <i className="pj-light pj-light-green" />
        </div>
        <span>Blogs · {posts.length} items</span>
      </div>
      <ul className="bf-grid">
        {posts.map((post) => (
          <li key={post.slug}>
            <a href={post.url}>
              <span className="bf-sheet">
                <img src={cover(post)} alt="" loading="lazy" decoding="async" />
                <i aria-hidden="true" />
              </span>
              <strong>{post.title}</strong>
              <Meta post={post} likes={likes} />
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** 3 · Film: the covers as frames on a strip of 35mm film. */
export function BlogFilm({ posts, likes }: DesignProps) {
  return (
    <ul className="bm">
      {posts.map((post, index) => (
        <li key={post.slug}>
          <a href={post.url}>
            <span className="bm-strip">
              <span className="bm-frame">
                <img src={cover(post)} alt="" loading="lazy" decoding="async" />
              </span>
              <small>
                {String(index + 1).padStart(2, "0")}
                <b>▸</b>
              </small>
            </span>
            <strong>{post.title}</strong>
            <Meta post={post} likes={likes} />
          </a>
        </li>
      ))}
    </ul>
  );
}

/** 4 · Front page: a lead story in a serif headline, the rest in a column. */
export function BlogPress({ posts, likes }: DesignProps) {
  const [lead, ...rest] = posts;
  return (
    <div className="bp">
      <p className="bp-mast">Dispatches</p>
      <div className="bp-grid">
        <a className="bp-lead" href={lead.url}>
          <span className="bp-kicker">Latest</span>
          <strong>{lead.title}</strong>
          <p>{lead.description}</p>
          <Meta post={lead} likes={likes} />
        </a>
        {rest.length > 0 && (
          <div className="bp-side">
            {rest.map((post) => (
              <a href={post.url} key={post.slug}>
                <strong>{post.title}</strong>
                <Meta post={post} likes={likes} />
              </a>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

/** 5 · Wallet: the posts as a stack of cards, the one under the pointer opening. */
export function BlogWallet({ posts, likes }: DesignProps) {
  return (
    <ul className="bw">
      {posts.map((post, index) => (
        <li key={post.slug} style={{ zIndex: index + 1 }}>
          <a href={post.url}>
            <img src={cover(post)} alt="" loading="lazy" decoding="async" />
            <span className="bw-shade" />
            <span className="bw-top">
              <strong>{post.title}</strong>
              <ArrowUpRight size={18} aria-hidden="true" />
            </span>
            <span className="bw-bottom">
              <Meta post={post} likes={likes} />
              <Tags post={post} />
            </span>
          </a>
        </li>
      ))}
    </ul>
  );
}

export const blogDesigns: Record<
  string,
  (props: DesignProps) => React.JSX.Element
> = {
  bento: BlogBento,
  finder: BlogFinder,
  film: BlogFilm,
  press: BlogPress,
  wallet: BlogWallet,
};
