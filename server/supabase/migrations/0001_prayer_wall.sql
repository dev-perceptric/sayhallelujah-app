-- Prayer Wall for the SayHallelujah app: posts, "I prayed" taps, reports and blocks.
-- People sign in anonymously from the app, so every row belongs to an auth user.
-- New posts start as 'pending' and show to others only after a moderator approves them.

create schema if not exists app_private;

-- Profiles ------------------------------------------------------------------

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  display_name text check (char_length(display_name) between 1 and 40),
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

create policy "read own profile" on public.profiles
  for select to authenticated using (id = (select auth.uid()));
create policy "create own profile" on public.profiles
  for insert to authenticated with check (id = (select auth.uid()));
create policy "update own profile" on public.profiles
  for update to authenticated using (id = (select auth.uid())) with check (id = (select auth.uid()));

-- Wall posts ----------------------------------------------------------------

create type public.wall_topic as enum ('Healing', 'Family', 'Work', 'Thanks', 'Other');
create type public.post_status as enum ('pending', 'approved', 'rejected', 'hidden');

create table public.wall_posts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  display_name text not null default 'Anonymous' check (char_length(display_name) between 1 and 40),
  topic public.wall_topic not null default 'Other',
  body text not null check (char_length(btrim(body)) between 1 and 400),
  status public.post_status not null default 'pending',
  prayer_count integer not null default 0,
  report_count integer not null default 0,
  created_at timestamptz not null default now()
);

create index wall_posts_feed on public.wall_posts (status, created_at desc);
create index wall_posts_user on public.wall_posts (user_id, created_at desc);

create table public.user_blocks (
  blocker_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  blocked_id uuid not null references auth.users (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (blocker_id, blocked_id),
  check (blocker_id <> blocked_id)
);

alter table public.wall_posts enable row level security;

create policy "read approved posts and own posts" on public.wall_posts
  for select to authenticated using (
    user_id = (select auth.uid())
    or (
      status = 'approved'
      and not exists (
        select 1 from public.user_blocks b
        where b.blocker_id = (select auth.uid()) and b.blocked_id = wall_posts.user_id
      )
    )
  );
create policy "create own posts" on public.wall_posts
  for insert to authenticated with check (user_id = (select auth.uid()));
create policy "delete own posts" on public.wall_posts
  for delete to authenticated using (user_id = (select auth.uid()));

-- Readers never see who wrote a post. Writers can set only the text fields.
revoke all on public.wall_posts from anon, authenticated;
grant select (id, display_name, topic, body, status, prayer_count, created_at) on public.wall_posts to authenticated;
grant insert (display_name, topic, body) on public.wall_posts to authenticated;
grant delete on public.wall_posts to authenticated;

-- Words that stop a post. Add rows in Studio to block more.
create table app_private.blocked_words (word text primary key);
insert into app_private.blocked_words (word) values
  ('fuck'), ('shit'), ('bitch'), ('cunt'), ('nigger'), ('faggot'), ('retard');

create function app_private.check_new_post() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if exists (
    select 1 from app_private.blocked_words w
    where new.body ~* ('\m' || w.word) or new.display_name ~* ('\m' || w.word)
  ) then
    raise exception 'post_blocked' using hint = 'Please reword your request.';
  end if;

  if (
    select count(*) from public.wall_posts p
    where p.user_id = new.user_id and p.created_at > now() - interval '1 day'
  ) >= 5 then
    raise exception 'post_limit' using hint = 'You can share up to 5 requests a day.';
  end if;

  new.body := btrim(new.body);
  new.status := 'pending';
  new.prayer_count := 0;
  new.report_count := 0;
  return new;
end;
$$;

create trigger check_new_post before insert on public.wall_posts
  for each row execute function app_private.check_new_post();

-- "I prayed" taps -------------------------------------------------------------

create table public.wall_prayers (
  post_id uuid not null references public.wall_posts (id) on delete cascade,
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (post_id, user_id)
);

alter table public.wall_prayers enable row level security;

create policy "read own prayers" on public.wall_prayers
  for select to authenticated using (user_id = (select auth.uid()));
create policy "pray for visible posts" on public.wall_prayers
  for insert to authenticated with check (
    user_id = (select auth.uid())
    and exists (select 1 from public.wall_posts p where p.id = post_id and p.status = 'approved')
  );
create policy "undo own prayers" on public.wall_prayers
  for delete to authenticated using (user_id = (select auth.uid()));

revoke all on public.wall_prayers from anon, authenticated;
grant select, delete on public.wall_prayers to authenticated;
grant insert (post_id) on public.wall_prayers to authenticated;

create function app_private.count_prayers() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if tg_op = 'INSERT' then
    update public.wall_posts set prayer_count = prayer_count + 1 where id = new.post_id;
    return new;
  end if;
  update public.wall_posts set prayer_count = greatest(prayer_count - 1, 0) where id = old.post_id;
  return old;
end;
$$;

create trigger count_prayers after insert or delete on public.wall_prayers
  for each row execute function app_private.count_prayers();

-- Reports ---------------------------------------------------------------------

create table public.wall_reports (
  post_id uuid not null references public.wall_posts (id) on delete cascade,
  reporter_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  reason text check (char_length(reason) <= 200),
  created_at timestamptz not null default now(),
  primary key (post_id, reporter_id)
);

alter table public.wall_reports enable row level security;

create policy "report posts" on public.wall_reports
  for insert to authenticated with check (reporter_id = (select auth.uid()));

revoke all on public.wall_reports from anon, authenticated;
grant insert (post_id, reason) on public.wall_reports to authenticated;

-- Three reports hide a post until a moderator looks at it.
create function app_private.count_reports() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  update public.wall_posts
  set report_count = report_count + 1,
      status = case when report_count + 1 >= 3 and status = 'approved' then 'hidden'::public.post_status else status end
  where id = new.post_id;
  return new;
end;
$$;

create trigger count_reports after insert on public.wall_reports
  for each row execute function app_private.count_reports();

-- Blocks ----------------------------------------------------------------------

alter table public.user_blocks enable row level security;

create policy "read own blocks" on public.user_blocks
  for select to authenticated using (blocker_id = (select auth.uid()));
create policy "remove own blocks" on public.user_blocks
  for delete to authenticated using (blocker_id = (select auth.uid()));

revoke all on public.user_blocks from anon, authenticated;
grant select, delete on public.user_blocks to authenticated;

-- Blocks the author of a post without telling the reader who they are.
create function public.block_author(post_id uuid) returns void
language plpgsql security definer set search_path = '' as $$
declare
  author uuid;
begin
  select p.user_id into author from public.wall_posts p where p.id = block_author.post_id;
  if author is null or author = auth.uid() then
    return;
  end if;
  insert into public.user_blocks (blocker_id, blocked_id) values (auth.uid(), author)
  on conflict do nothing;
end;
$$;

revoke execute on function public.block_author(uuid) from public, anon;
grant execute on function public.block_author(uuid) to authenticated;

-- Account deletion (required by the App Store) --------------------------------

create function public.delete_my_account() returns void
language plpgsql security definer set search_path = '' as $$
begin
  delete from auth.users where id = auth.uid();
end;
$$;

revoke execute on function public.delete_my_account() from public, anon;
grant execute on function public.delete_my_account() to authenticated;

-- Moderators: approve with
--   update public.wall_posts set status = 'approved' where id = '...';
create view app_private.moderation_queue as
  select id, display_name, topic, body, status, report_count, created_at
  from public.wall_posts
  where status in ('pending', 'hidden')
  order by created_at;
