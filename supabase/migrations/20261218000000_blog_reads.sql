-- Who has opened each post: one row per post per visitor (the same visitor
-- cookie as blog_likes), so the count is people, not page loads. Only the
-- API function touches it, as the restricted portfolio_likes_app role.
create table if not exists portfolio_private.blog_reads (
  post_slug text not null,
  visitor_id uuid not null,
  created_at timestamptz not null default now(),
  primary key (post_slug, visitor_id)
);

alter table portfolio_private.blog_reads enable row level security;

grant select, insert on portfolio_private.blog_reads to portfolio_likes_app;

create policy blog_reads_app_access on portfolio_private.blog_reads
  for all to portfolio_likes_app using (true) with check (true);
