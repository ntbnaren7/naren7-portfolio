import { ArrowUpRight, Flame, Heart } from "lucide-react";
import { blogs as blogsData } from "../../data/portfolio";
import type { blogs } from "../../data/portfolio";
import "../../styles/projects-showcase.css";
import "../../styles/blog-designs.css";

export type Post = (typeof blogs)[number];
export type DesignProps = {
  posts: Post[];
  likes: Record<string, { count: number } | undefined>;
};

// The post readers open most.
const popularSlug = blogsData[0]?.slug;

function Popular({ post }: { post: Post }) {
  if (post.slug !== popularSlug) return null;
  return (
    <span className="bd-popular">
      <span className="bd-fire" aria-hidden="true">
        <i />
        <i />
        <i />
      </span>
      <Flame size={12} aria-hidden="true" />
      <span className="bd-popular-word">Popular</span>
    </span>
  );
}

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

/** The title line every design shares: big title, dotted leader, arrow. */
function TitleLine({ post }: { post: Post }) {
  return (
    <span className="bd-toc-line">
      <strong>{post.title}</strong>
      <Popular post={post} />
      <i aria-hidden="true" />
      <ArrowUpRight size={18} aria-hidden="true" />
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

/** 1 · Contents: a book's table of contents, as it was. */
export function BlogContents({ posts, likes }: DesignProps) {
  return (
    <ol className="bd-toc">
      {posts.map((post) => (
        <li key={post.slug}>
          <a href={post.url}>
            <TitleLine post={post} />
            <span className="bd-toc-sub">{post.description}</span>
            <Meta post={post} likes={likes} />
          </a>
        </li>
      ))}
    </ol>
  );
}

/** 2 · Plates: the contents, each entry with its cover in a silver bezel. */
export function BlogPlates({ posts, likes }: DesignProps) {
  return (
    <ol className="bd-toc bd-plates">
      {posts.map((post) => (
        <li key={post.slug}>
          <a href={post.url}>
            <span className="bd-plate-text">
              <TitleLine post={post} />
              <span className="bd-toc-sub">{post.description}</span>
              <Meta post={post} likes={likes} />
            </span>
            <span className="bd-bezel">
              <img src={cover(post)} alt="" loading="lazy" decoding="async" />
            </span>
          </a>
        </li>
      ))}
    </ol>
  );
}

/** 3 · Window: the contents inside a Mac document window. */
export function BlogWindow({ posts, likes }: DesignProps) {
  return (
    <div className="bd-win">
      <Lights title={`Contents · ${posts.length} posts`} />
      <ol className="bd-toc bd-toc-in">
        {posts.map((post) => (
          <li key={post.slug}>
            <a href={post.url}>
              <TitleLine post={post} />
              <span className="bd-toc-sub">{post.description}</span>
              <Meta post={post} likes={likes} />
            </a>
          </li>
        ))}
      </ol>
    </div>
  );
}

/** 4 · Peek: plain contents; the cover floats out to the right on hover. */
export function BlogPeek({ posts, likes }: DesignProps) {
  return (
    <ol className="bd-toc bd-peek">
      {posts.map((post) => (
        <li key={post.slug}>
          <a href={post.url}>
            <TitleLine post={post} />
            <span className="bd-toc-sub">{post.description}</span>
            <Meta post={post} likes={likes} />
            <span className="bd-peek-card" aria-hidden="true">
              <img src={cover(post)} alt="" loading="lazy" decoding="async" />
            </span>
          </a>
        </li>
      ))}
    </ol>
  );
}

/** 5 · Chapters: each entry a card with a tall number and the tags. */
export function BlogChapters({ posts, likes }: DesignProps) {
  return (
    <ol className="bd-toc bd-chapters">
      {posts.map((post) => (
        <li key={post.slug}>
          <a href={post.url}>
            <span className="bd-chapter-body">
              <span className="bd-toc-line">
                <strong>{post.title}</strong>
                <Popular post={post} />
                <i aria-hidden="true" />
                <ArrowUpRight size={18} aria-hidden="true" />
              </span>
              <span className="bd-toc-sub">{post.description}</span>
              <span className="bd-tags">
                {post.tags.map((tag) => (
                  <span key={tag}>{tag}</span>
                ))}
              </span>
              <Meta post={post} likes={likes} />
            </span>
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
  contents: BlogContents,
  plates: BlogPlates,
  window: BlogWindow,
  peek: BlogPeek,
  chapters: BlogChapters,
};
