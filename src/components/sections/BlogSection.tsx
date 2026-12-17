import { useEffect, useRef, useState } from "react";
import { ChevronDown, Heart } from "lucide-react";
import { blogs, profile, sectionIntros } from "../../data/portfolio";
import { useMediaQuery } from "../../hooks/useMediaQuery";
import { useRootData } from "../../hooks/useRootData";
import { useBlogLikes } from "../../hooks/useBlogLikes";
import { BlogLikeCount } from "../ui/BlogLikeButton";
import { BellIcon } from "../ui/BellIcon";
import { Icon } from "../ui/Icon";
import { SectionHeading } from "../ui/SectionHeading";
import { BlogSubscribeDialog } from "../BlogSubscribeDialog";
import { blogDesigns } from "./BlogDesigns";

/** A fixed-height list that scrolls without a scrollbar; the edges fade and a
 *  chevron shows there is more above or below. */
function Scroller({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const [edge, setEdge] = useState({ top: false, bottom: false });
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const update = () =>
      setEdge({
        top: el.scrollTop > 4,
        bottom: el.scrollTop + el.clientHeight < el.scrollHeight - 4,
      });
    update();
    el.addEventListener("scroll", update, { passive: true });
    const observer = new ResizeObserver(update);
    observer.observe(el);
    return () => {
      el.removeEventListener("scroll", update);
      observer.disconnect();
    };
  }, []);
  return (
    <div className="bd-scroll" data-top={edge.top} data-bottom={edge.bottom}>
      <div className="bd-scroll-pane" ref={ref}>
        {children}
      </div>
      <span className="bd-scroll-hint" aria-hidden="true">
        <ChevronDown size={14} />
      </span>
    </div>
  );
}

export function BlogSection({ showViewAll = true }: { showViewAll?: boolean }) {
  const { likes } = useBlogLikes();
  const [subscribeOpen, setSubscribeOpen] = useState(false);
  const desktop = useMediaQuery("(min-width: 768px)");
  const design = useRootData("blogs");
  const Design = desktop
    ? (blogDesigns[design ?? ""] ?? blogDesigns.contents)
    : undefined;
  const visibleBlogs = blogs;

  return (
    <section id="blogs" className="portfolio-section blog-section">
      <SectionHeading intro={sectionIntros.blogs}>
        {desktop ? "what I write / blogs." : "Blogs"}
      </SectionHeading>
      {Design && (
        <Scroller>
          <Design posts={visibleBlogs} likes={likes} />
        </Scroller>
      )}
      {!Design &&
        visibleBlogs.map((blog, i) => (
          <a
            className={`blog-row ${i === visibleBlogs.length - 1 ? "full-divider" : "local-divider"}`}
            href={blog.url}
            key={blog.title}
          >
            <div>
              <h3>{blog.title}</h3>
              <div className="blog-meta">
                <span>
                  <Icon name="calendar" />
                  {blog.date}
                </span>
                <span className="blog-likes">
                  <Heart size={13} aria-hidden="true" />
                  {likes[blog.slug] && (
                    <span className="sr-only">
                      {likes[blog.slug].count} likes
                    </span>
                  )}
                  <BlogLikeCount count={likes[blog.slug]?.count} />
                </span>
                <i />
                {blog.tags.map((tag) => (
                  <span className="tag" key={tag}>
                    {tag}
                  </span>
                ))}
              </div>
            </div>
            <Icon name="arrow-right" size={16} />
          </a>
        ))}
      <div className="view-all-row full-divider blog-actions">
        {showViewAll && (
          <a className="framed-button" href={profile.blogUrl}>
            View All
            <Icon name="arrow-right" size={13} />
          </a>
        )}
        <button
          type="button"
          className="framed-button shine-button"
          onClick={() => setSubscribeOpen(true)}
          aria-haspopup="dialog"
        >
          <span className="shine-button-label">
            <BellIcon size={14} />
            Get notified
          </span>
          <span className="shine-button-border" aria-hidden="true" />
        </button>
      </div>
      <BlogSubscribeDialog
        open={subscribeOpen}
        onClose={() => setSubscribeOpen(false)}
      />
    </section>
  );
}
