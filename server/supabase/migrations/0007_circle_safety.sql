-- Report and block in prayer circles, which the App Store asks for wherever people can post.
-- A reported request disappears for the person who reported it. Moderators then read it and keep it or remove it.
-- Circle blocks have their own table. Sharing one with the Prayer Wall would show who wrote an anonymous wall post,
-- because people in a circle know each other.

create table public.circle_reports (
  post_id uuid not null references public.circle_posts (id) on delete cascade,
  reporter_id uuid not null references auth.users (id) on delete cascade,
  reason text not null check (char_length(reason) between 1 and 200),
  created_at timestamptz not null default now(),
  reviewed_at timestamptz,
  primary key (post_id, reporter_id)
);

create table public.circle_blocks (
  blocker_id uuid not null references auth.users (id) on delete cascade,
  blocked_id uuid not null references auth.users (id) on delete cascade,
  -- The name the person used, so the Blocked list can show who it is.
  display_name text not null,
  created_at timestamptz not null default now(),
  primary key (blocker_id, blocked_id),
  check (blocker_id <> blocked_id)
);

alter table public.circle_reports enable row level security;
alter table public.circle_blocks enable row level security;

create policy "read own circle blocks" on public.circle_blocks
  for select to authenticated using (blocker_id = (select auth.uid()));
create policy "remove own circle blocks" on public.circle_blocks
  for delete to authenticated using (blocker_id = (select auth.uid()));

revoke all on public.circle_reports, public.circle_blocks from anon, authenticated;
grant select, delete on public.circle_blocks to authenticated;

-- What each person sees --------------------------------------------------------------

create function app_private.has_hidden_circle_post(post uuid, author uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.circle_blocks b
    where b.blocker_id = auth.uid() and b.blocked_id = has_hidden_circle_post.author
  ) or exists (
    select 1 from public.circle_reports r
    where r.reporter_id = auth.uid() and r.post_id = has_hidden_circle_post.post
  );
$$;

drop policy "members read requests" on public.circle_posts;
create policy "members read requests" on public.circle_posts
  for select to authenticated using (
    app_private.is_circle_member(circle_id) and not app_private.has_hidden_circle_post(id, user_id)
  );

-- Functions the app calls ------------------------------------------------------------

create function public.report_circle_post(post_id uuid, reason text) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not exists (
    select 1 from public.circle_posts p
    where p.id = report_circle_post.post_id and p.user_id <> auth.uid() and app_private.is_circle_member(p.circle_id)
  ) then
    return;
  end if;
  insert into public.circle_reports (post_id, reporter_id, reason)
  values (report_circle_post.post_id, auth.uid(), report_circle_post.reason)
  on conflict do nothing;
  if found then
    -- Requests in a circle are private, so the alert doesn't repeat what it says.
    perform app_private.push_to_users(
      array(select u.id from auth.users u join app_private.moderators m on m.email = lower(u.email)),
      'Circle request reported',
      report_circle_post.reason,
      jsonb_build_object('kind', 'review', 'post_id', report_circle_post.post_id),
      false
    );
  end if;
end;
$$;

-- Works for anyone in the circle, and for someone who left but whose requests are still there.
create function public.block_circle_member(circle_id uuid, member_id uuid) returns void
language plpgsql security definer set search_path = '' as $$
declare
  member_name text;
begin
  if block_circle_member.member_id = auth.uid() or not app_private.is_circle_member(block_circle_member.circle_id) then
    return;
  end if;
  select coalesce(
    (select m.display_name from public.circle_members m
     where m.circle_id = block_circle_member.circle_id and m.user_id = block_circle_member.member_id),
    (select p.display_name from public.circle_posts p
     where p.circle_id = block_circle_member.circle_id and p.user_id = block_circle_member.member_id
     order by p.created_at desc limit 1)
  ) into member_name;
  if member_name is null then
    return;
  end if;
  insert into public.circle_blocks (blocker_id, blocked_id, display_name)
  values (auth.uid(), block_circle_member.member_id, member_name)
  on conflict do nothing;
end;
$$;

create function public.circle_review_queue()
returns table (id uuid, display_name text, body text, answer_note text, created_at timestamptz, report_count integer, reasons text[])
language plpgsql stable security definer set search_path = '' as $$
begin
  if not public.is_moderator() then
    raise exception 'not_moderator';
  end if;
  return query
    select p.id, p.display_name, p.body, p.answer_note, p.created_at, count(*)::integer, array_agg(distinct r.reason)
    from public.circle_reports r join public.circle_posts p on p.id = r.post_id
    where r.reviewed_at is null
    group by p.id
    order by min(r.created_at)
    limit 100;
end;
$$;

-- Removing deletes the request for everyone. Keeping it clears it from the queue until someone else reports it.
-- Only reported requests can be touched, because moderators have no other reason to reach into a private circle.
create function public.moderate_circle_post(post_id uuid, remove boolean) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not public.is_moderator() then
    raise exception 'not_moderator';
  end if;
  if moderate_circle_post.remove then
    delete from public.circle_posts p
    where p.id = moderate_circle_post.post_id
      and exists (select 1 from public.circle_reports r where r.post_id = p.id);
  else
    update public.circle_reports r set reviewed_at = now()
    where r.post_id = moderate_circle_post.post_id and r.reviewed_at is null;
  end if;
end;
$$;

revoke execute on function public.report_circle_post(uuid, text) from public, anon;
revoke execute on function public.block_circle_member(uuid, uuid) from public, anon;
revoke execute on function public.circle_review_queue() from public, anon;
revoke execute on function public.moderate_circle_post(uuid, boolean) from public, anon;
grant execute on function public.report_circle_post(uuid, text) to authenticated;
grant execute on function public.block_circle_member(uuid, uuid) to authenticated;
grant execute on function public.circle_review_queue() to authenticated;
grant execute on function public.moderate_circle_post(uuid, boolean) to authenticated;

-- Push alerts ------------------------------------------------------------------------
-- The same alerts as before, without the ones that come from someone the person blocked.

create function app_private.without_blockers(people uuid[], author uuid) returns uuid[]
language sql stable security definer set search_path = '' as $$
  select array(
    select person from unnest(without_blockers.people) person
    where not exists (
      select 1 from public.circle_blocks b where b.blocker_id = person and b.blocked_id = without_blockers.author
    )
  );
$$;

create or replace function app_private.send_circle_post_alert() returns trigger
language plpgsql security definer set search_path = '' as $$
declare
  circle_name text;
begin
  select c.name into circle_name from public.circles c where c.id = new.circle_id;
  perform app_private.push_to_users(
    app_private.without_blockers(
      array(select m.user_id from public.circle_members m where m.circle_id = new.circle_id and m.user_id <> new.user_id),
      new.user_id
    ),
    new.display_name || ' asked ' || circle_name || ' for prayer',
    left(new.body, 120),
    jsonb_build_object('kind', 'circle', 'circle_id', new.circle_id, 'post_id', new.id)
  );
  return new;
end;
$$;

create or replace function app_private.send_circle_prayer_alert() returns trigger
language plpgsql security definer set search_path = '' as $$
declare
  author uuid;
  circle uuid;
  total integer;
  last_alert timestamptz;
  who text;
begin
  select p.user_id, p.circle_id, p.prayer_count, p.last_prayer_alert_at into author, circle, total, last_alert
  from public.circle_posts p where p.id = new.post_id;
  if author is null or author = new.user_id or last_alert > now() - interval '1 hour' then
    return new;
  end if;
  if cardinality(app_private.without_blockers(array[author], new.user_id)) = 0 then
    return new;
  end if;
  select m.display_name into who from public.circle_members m where m.circle_id = circle and m.user_id = new.user_id;
  update public.circle_posts set last_prayer_alert_at = now() where id = new.post_id;
  perform app_private.push_to_users(
    array[author],
    coalesce(who, 'Someone') || ' prayed for you 🙏',
    case when total > 1 then total || ' people in your circle have prayed for your request.'
         else 'Your circle is praying for your request.' end,
    jsonb_build_object('kind', 'circle', 'circle_id', circle, 'post_id', new.post_id)
  );
  return new;
end;
$$;

create or replace function app_private.send_circle_answered_alert() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  perform app_private.push_to_users(
    app_private.without_blockers(
      array(
        select w.user_id from public.circle_prayers w
        where w.post_id = new.id and w.user_id <> new.user_id
          and not exists (select 1 from public.circle_reports r where r.post_id = new.id and r.reporter_id = w.user_id)
      ),
      new.user_id
    ),
    'God answered this 🙌',
    coalesce(
      new.answer_note,
      new.display_name || '''s request was answered: "' || left(new.body, 80) || case when char_length(new.body) > 80 then '…"' else '"' end
    ) || ' Thank you for praying.',
    jsonb_build_object('kind', 'circle', 'circle_id', new.circle_id, 'post_id', new.id)
  );
  return new;
end;
$$;
