import { useState } from "react";
import { Bell } from "lucide-react";
import { blogs, profile } from "../../data/portfolio";
import { useBlogLikes } from "../../hooks/useBlogLikes";
import { Icon } from "../ui/Icon";
import { SectionHeading } from "../ui/SectionHeading";
import { BlogSubscribeDialog } from "../BlogSubscribeDialog";
import { BlogContents } from "./BlogContents";

export function BlogSection({ showViewAll = true }: { showViewAll?: boolean }) {
  const { likes } = useBlogLikes();
  const [subscribeOpen, setSubscribeOpen] = useState(false);
  // The home page shows the two latest posts; the archive shows them all.
  const visibleBlogs = showViewAll ? blogs.slice(0, 2) : blogs;

  return (
    <section id="blogs" className="portfolio-section blog-section">
      <SectionHeading>what I write / blogs.</SectionHeading>
      <div className="bd-plain">
        <BlogContents posts={visibleBlogs} likes={likes} />
      </div>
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
            <Bell
              className="bell-icon-body"
              size={14}
              strokeWidth={1.9}
              aria-hidden="true"
            />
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
