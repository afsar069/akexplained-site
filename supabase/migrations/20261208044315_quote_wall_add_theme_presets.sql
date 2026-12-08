-- Expand the preset range while keeping the IDs of all existing themes.
begin;
alter table public.qw_posts
  drop constraint qw_posts_theme_check,
  add constraint qw_posts_theme_check check (theme between 0 and 11);
commit;
