import { StrictMode, type MouseEvent, useState } from "react";
import { flushSync } from "react-dom";
import { createRoot } from "react-dom/client";
import { PortfolioSubpage } from "./components/PortfolioSubpage";
import { VercelTelemetry } from "./components/VercelTelemetry";
import { BlogSection } from "./components/sections/BlogSection";
import { BlogLikeButton } from "./components/ui/BlogLikeButton";
import { Reader, prepareBody, splitHeading } from "./components/blog/Reader";
import { blogEditorial } from "./data/blog-editorial";
import { blogs, profile } from "./data/portfolio";
import { useBlogReads } from "./hooks/useBlogReads";
import { useBlogLikes } from "./hooks/useBlogLikes";
import { blogReturnUrl, scrollIntoBlog } from "./lib/blog-scroll";
import { startReveal } from "./lib/reveal";
// The light theme's overrides load after every section's styles.
import "./styles/light.css";

const bodies = import.meta.glob<string>("./data/blogs/*.html", {
  eager: true,
  query: "?raw",
  import: "default",
});
const path = window.location.pathname.replace(/\/(?:index\.html)?$/, "");
const post = blogs.find((blog) => blog.url === `${path}/`);
const slug = path.split("/").at(-1);
const body = bodies[`./data/blogs/${slug}.html`];
const editorial = slug ? blogEditorial[slug] : undefined;
const headings = body
  ? Array.from(
      new DOMParser()
        .parseFromString(body, "text/html")
        .querySelectorAll("h2[id]"),
    )
  : [];
const readerHeadings = headings.map((heading) =>
  splitHeading(heading.id, heading.textContent ?? ""),
);
const readerBody = body ? prepareBody(body, editorial?.underline) : "";

const referrer = document.referrer ? new URL(document.referrer) : undefined;
const localReferrer =
  referrer?.origin === location.origin ? referrer.pathname : "";
const fromPortfolio = post && ["/", "/index.html"].includes(localReferrer);
const backToPortfolio = !post || fromPortfolio;
const backHref = backToPortfolio ? blogReturnUrl : profile.blogUrl;
const backLabel = backToPortfolio ? "Back to portfolio" : "Back to all blogs";

function isRegularClick(event: MouseEvent<HTMLAnchorElement>) {
  return (
    event.button === 0 &&
    !event.metaKey &&
    !event.ctrlKey &&
    !event.shiftKey &&
    !event.altKey
  );
}

function jumpToHeading(event: MouseEvent<HTMLAnchorElement>, id: string) {
  const heading = document.getElementById(id);
  if (!heading || !isRegularClick(event)) return;
  event.preventDefault();
  history.replaceState(history.state, "", event.currentTarget.hash);
  heading.tabIndex = -1;
  heading.focus({ preventScroll: true });
  heading.scrollIntoView();
}

function BlogPage() {
  const [savingLike, setSavingLike] = useState(false);
  const [likeSaveFailed, setLikeSaveFailed] = useState(false);
  const { likes, failed: likesFailed, setLiked } = useBlogLikes(Boolean(post));
  const readers = useBlogReads(post?.slug);
  const postLikes = post && likes[post.slug];
  const likeStatus = likesFailed
    ? "Likes unavailable"
    : likeSaveFailed
      ? "Could not save. Try again."
      : "";
  async function toggleLike() {
    if (!post || !postLikes || savingLike) return;
    setSavingLike(true);
    setLikeSaveFailed(false);
    try {
      await setLiked(post.slug, !postLikes.liked);
    } catch {
      setLikeSaveFailed(true);
    } finally {
      setSavingLike(false);
    }
  }

  const likeButton = (
    <BlogLikeButton
      post={postLikes}
      disabled={!postLikes || savingLike}
      onToggle={toggleLike}
    />
  );

  return (
    <PortfolioSubpage
      label={post ? <strong>All blogs</strong> : <h1>Blog</h1>}
      backHref={backHref}
      backLabel={backLabel}
      current="blogs"
      footer={post ? "Thanks for reading." : undefined}
      accent={editorial?.accent}
      layout={post ? "reader" : undefined}
    >
      {post ? (
        <Reader
          post={post}
          editorial={editorial}
          body={readerBody}
          headings={readerHeadings}
          likeButton={likeButton}
          likeStatus={likeStatus}
          onJump={jumpToHeading}
          readers={readers}
        />
      ) : (
        <BlogSection showViewAll={false} />
      )}
    </PortfolioSubpage>
  );
}

const root = createRoot(document.getElementById("root")!);
flushSync(() => {
  root.render(
    <StrictMode>
      <BlogPage />
      <VercelTelemetry />
    </StrictMode>,
  );
});
if (post) scrollIntoBlog();
startReveal();
