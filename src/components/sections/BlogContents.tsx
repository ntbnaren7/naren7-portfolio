import { ArrowUpRight, Flame, Heart } from "lucide-react";
import { blogs as blogsData } from "../../data/portfolio";
import type { blogs } from "../../data/portfolio";
import "../../styles/blog-list.css";

type Post = (typeof blogs)[number];
export type BlogContentsProps = {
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

// "Nov 24, 2026" becomes "24 Nov, '26" for phones.
function shortDate(date: string) {
  const match = /^(\w+) (\d+), \d\d(\d\d)$/.exec(date);
  return match ? `${match[2]} ${match[1]}, '${match[3]}` : date;
}

function Meta({
  post,
  likes,
}: {
  post: Post;
  likes: BlogContentsProps["likes"];
}) {
  const count = likes[post.slug]?.count ?? 0;
  return (
    <span className="bd-meta">
      <span className="bd-date-full">{post.date}</span>
      <span className="bd-date-short">{shortDate(post.date)}</span>
      <i />
      {post.readingTime}
      <i />
      <span className="bd-likes">
        <Heart size={12} aria-hidden="true" />
        {count}
        <span className="sr-only"> likes</span>
      </span>
      <span className="bd-popular-slot">
        <Popular post={post} />
      </span>
    </span>
  );
}

/** A post's title line: big title, dotted leader, arrow. */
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

/** The posts as a book's table of contents: big titles with dotted leaders. */
export function BlogContents({ posts, likes }: BlogContentsProps) {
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
