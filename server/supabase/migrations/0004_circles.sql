-- Prayer circles: private groups for friends, families and churches.
-- Only members can see a circle, its members and its requests. People join with an 8-letter invite code.
-- Requests in a circle skip the Prayer Wall review, because only people the owner invited can read them.
-- Every change that needs more than one row goes through a function below, so the rules live in one place.

-- Tables ------------------------------------------------------------------------

create table public.circles (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(btrim(name)) between 1 and 40),
  invite_code text not null unique check (invite_code ~ '^[A-HJ-NP-Z2-9]{8}$'),
  owner_id uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now()
);

create table public.circle_members (
  circle_id uuid not null references public.circles (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  display_name text not null check (char_length(btrim(display_name)) between 1 and 40),
  role text not null default 'member' check (role in ('owner', 'member')),
  joined_at timestamptz not null default now(),
  primary key (circle_id, user_id)
);

create index circle_members_user on public.circle_members (user_id);

create table public.circle_posts (
  id uuid primary key default gen_random_uuid(),
  circle_id uuid not null references public.circles (id) on delete cascade,
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  display_name text not null check (char_length(btrim(display_name)) between 1 and 40),
  body text not null check (char_length(btrim(body)) between 1 and 400),
  prayer_count integer not null default 0,
  answered_at timestamptz,
  answer_note text check (char_length(answer_note) <= 300),
  last_prayer_alert_at timestamptz,
  created_at timestamptz not null default now()
);

create index circle_posts_feed on public.circle_posts (circle_id, created_at desc);

create table public.circle_prayers (
  post_id uuid not null references public.circle_posts (id) on delete cascade,
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (post_id, user_id)
);

-- Failed invite codes, so nobody can guess their way into a circle.
create table app_private.circle_join_attempts (
  user_id uuid not null references auth.users (id) on delete cascade,
  tried_at timestamptz not null default now()
);

create index circle_join_attempts_user on app_private.circle_join_attempts (user_id, tried_at desc);

-- Helpers -----------------------------------------------------------------------

-- Runs without row security, so policies can ask "is this person in the circle?" without looping.
create function app_private.is_circle_member(circle uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.circle_members m
    where m.circle_id = is_circle_member.circle and m.user_id = auth.uid()
  );
$$;

create function app_private.is_circle_owner(circle uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.circle_members m
    where m.circle_id = is_circle_owner.circle and m.user_id = auth.uid() and m.role = 'owner'
  );
$$;

-- 8 letters and digits with the look-alikes (I, O, 0, 1) left out, so codes are easy to read aloud.
create function app_private.new_invite_code() returns text
language plpgsql volatile set search_path = '' as $$
declare
  alphabet constant text := 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  bytes bytea;
  code text;
begin
  loop
    bytes := uuid_send(gen_random_uuid());
    code := '';
    for i in 0 .. 7 loop
      code := code || substr(alphabet, 1 + get_byte(bytes, i) % 32, 1);
    end loop;
    exit when not exists (select 1 from public.circles c where c.invite_code = code);
  end loop;
  return code;
end;
$$;

create function app_private.clean_name(value text) returns text
language plpgsql immutable set search_path = '' as $$
begin
  return coalesce(nullif(left(btrim(coalesce(value, '')), 40), ''), 'Friend');
end;
$$;

-- Row security --------------------------------------------------------------------

alter table public.circles enable row level security;
alter table public.circle_members enable row level security;
alter table public.circle_posts enable row level security;
alter table public.circle_prayers enable row level security;
alter table app_private.circle_join_attempts enable row level security;

create policy "members read their circles" on public.circles
  for select to authenticated using (app_private.is_circle_member(id));

create policy "members read each other" on public.circle_members
  for select to authenticated using (app_private.is_circle_member(circle_id));

create policy "members read requests" on public.circle_posts
  for select to authenticated using (app_private.is_circle_member(circle_id));
create policy "members share requests" on public.circle_posts
  for insert to authenticated with check (user_id = (select auth.uid()) and app_private.is_circle_member(circle_id));
create policy "authors and owners delete requests" on public.circle_posts
  for delete to authenticated using (user_id = (select auth.uid()) or app_private.is_circle_owner(circle_id));

create policy "read own circle prayers" on public.circle_prayers
  for select to authenticated using (user_id = (select auth.uid()));
create policy "pray in own circles" on public.circle_prayers
  for insert to authenticated with check (
    user_id = (select auth.uid())
    and exists (select 1 from public.circle_posts p where p.id = post_id and app_private.is_circle_member(p.circle_id))
  );
create policy "undo own circle prayers" on public.circle_prayers
  for delete to authenticated using (user_id = (select auth.uid()));

revoke all on public.circles, public.circle_members, public.circle_posts, public.circle_prayers from anon, authenticated;
grant select (id, name, invite_code, owner_id, created_at) on public.circles to authenticated;
grant select (circle_id, user_id, display_name, role, joined_at) on public.circle_members to authenticated;
grant select (id, circle_id, user_id, display_name, body, prayer_count, answered_at, answer_note, created_at) on public.circle_posts to authenticated;
grant insert (circle_id, display_name, body) on public.circle_posts to authenticated;
grant delete on public.circle_posts to authenticated;
grant select, delete on public.circle_prayers to authenticated;
grant insert (post_id) on public.circle_prayers to authenticated;

-- New requests: kind words only, and at most 20 a day per person.
create function app_private.check_circle_post() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if app_private.has_blocked_word(new.body) or app_private.has_blocked_word(new.display_name) then
    raise exception 'post_blocked' using hint = 'Please reword your request.';
  end if;
  if (
    select count(*) from public.circle_posts p
    where p.user_id = new.user_id and p.created_at > now() - interval '1 day'
  ) >= 20 then
    raise exception 'post_limit' using hint = 'You can share up to 20 circle requests a day.';
  end if;
  new.body := btrim(new.body);
  new.display_name := app_private.clean_name(new.display_name);
  new.prayer_count := 0;
  new.answered_at := null;
  new.answer_note := null;
  return new;
end;
$$;

create trigger check_circle_post before insert on public.circle_posts
  for each row execute function app_private.check_circle_post();

create function app_private.count_circle_prayers() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if tg_op = 'INSERT' then
    update public.circle_posts set prayer_count = prayer_count + 1 where id = new.post_id;
    return new;
  end if;
  update public.circle_posts set prayer_count = greatest(prayer_count - 1, 0) where id = old.post_id;
  return old;
end;
$$;

create trigger count_circle_prayers after insert or delete on public.circle_prayers
  for each row execute function app_private.count_circle_prayers();

-- Functions the app calls ------------------------------------------------------------

create function public.create_circle(name text, display_name text) returns uuid
language plpgsql security definer set search_path = '' as $$
declare
  circle uuid;
begin
  if auth.uid() is null then
    raise exception 'not_signed_in';
  end if;
  if app_private.has_blocked_word(create_circle.name) then
    raise exception 'post_blocked' using hint = 'Please pick another name.';
  end if;
  if (select count(*) from public.circles c where c.owner_id = auth.uid()) >= 10 then
    raise exception 'circle_limit' using hint = 'You can start up to 10 circles.';
  end if;
  insert into public.circles (name, invite_code, owner_id)
  values (btrim(create_circle.name), app_private.new_invite_code(), auth.uid())
  returning id into circle;
  insert into public.circle_members (circle_id, user_id, display_name, role)
  values (circle, auth.uid(), app_private.clean_name(create_circle.display_name), 'owner');
  return circle;
end;
$$;

create function public.join_circle(code text, display_name text) returns uuid
language plpgsql security definer set search_path = '' as $$
declare
  circle uuid;
begin
  if auth.uid() is null then
    raise exception 'not_signed_in';
  end if;
  if (
    select count(*) from app_private.circle_join_attempts a
    where a.user_id = auth.uid() and a.tried_at > now() - interval '1 hour'
  ) >= 10 then
    raise exception 'join_limit' using hint = 'Too many wrong codes. Try again in an hour.';
  end if;
  select c.id into circle from public.circles c where c.invite_code = upper(btrim(join_circle.code));
  -- A wrong code returns null instead of an error, so the failed try is saved and counts toward the limit.
  if circle is null then
    insert into app_private.circle_join_attempts (user_id) values (auth.uid());
    return null;
  end if;
  if (select count(*) from public.circle_members m where m.circle_id = circle) >= 200 then
    raise exception 'circle_full' using hint = 'This circle is full.';
  end if;
  insert into public.circle_members (circle_id, user_id, display_name)
  values (circle, auth.uid(), app_private.clean_name(join_circle.display_name))
  on conflict on constraint circle_members_pkey do nothing;
  return circle;
end;
$$;

create function public.leave_circle(circle_id uuid) returns void
language sql security definer set search_path = '' as $$
  delete from public.circle_members m where m.circle_id = leave_circle.circle_id and m.user_id = auth.uid();
$$;

-- When the owner leaves or deletes their account, the longest-standing member takes over.
-- The last person out closes the circle and its requests.
create function app_private.after_member_leaves() returns trigger
language plpgsql security definer set search_path = '' as $$
declare
  heir uuid;
begin
  if not exists (select 1 from public.circle_members m where m.circle_id = old.circle_id) then
    delete from public.circles c where c.id = old.circle_id;
    return old;
  end if;
  if old.role = 'owner' then
    select m.user_id into heir from public.circle_members m
    where m.circle_id = old.circle_id order by m.joined_at limit 1;
    update public.circle_members m set role = 'owner' where m.circle_id = old.circle_id and m.user_id = heir;
    update public.circles c set owner_id = heir where c.id = old.circle_id;
  end if;
  return old;
end;
$$;

create trigger after_member_leaves after delete on public.circle_members
  for each row execute function app_private.after_member_leaves();

create function public.remove_circle_member(circle_id uuid, member_id uuid) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not app_private.is_circle_owner(remove_circle_member.circle_id) then
    raise exception 'not_owner';
  end if;
  if remove_circle_member.member_id = auth.uid() then
    return;
  end if;
  delete from public.circle_members m
  where m.circle_id = remove_circle_member.circle_id and m.user_id = remove_circle_member.member_id;
end;
$$;

-- A new code stops old invites from working.
create function public.reset_circle_code(circle_id uuid) returns text
language plpgsql security definer set search_path = '' as $$
declare
  code text;
begin
  if not app_private.is_circle_owner(reset_circle_code.circle_id) then
    raise exception 'not_owner';
  end if;
  code := app_private.new_invite_code();
  update public.circles c set invite_code = code where c.id = reset_circle_code.circle_id;
  return code;
end;
$$;

create function public.rename_circle(circle_id uuid, name text) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not app_private.is_circle_owner(rename_circle.circle_id) then
    raise exception 'not_owner';
  end if;
  if app_private.has_blocked_word(rename_circle.name) then
    raise exception 'post_blocked' using hint = 'Please pick another name.';
  end if;
  update public.circles c set name = btrim(rename_circle.name) where c.id = rename_circle.circle_id;
end;
$$;

create function public.mark_circle_answered(post_id uuid, note text default null) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if app_private.has_blocked_word(note) then
    raise exception 'post_blocked' using hint = 'Please reword your note.';
  end if;
  update public.circle_posts p
  set answered_at = coalesce(p.answered_at, now()),
      answer_note = nullif(btrim(coalesce(mark_circle_answered.note, '')), '')
  where p.id = mark_circle_answered.post_id and p.user_id = auth.uid();
end;
$$;

revoke execute on function public.create_circle(text, text) from public, anon;
revoke execute on function public.join_circle(text, text) from public, anon;
revoke execute on function public.leave_circle(uuid) from public, anon;
revoke execute on function public.remove_circle_member(uuid, uuid) from public, anon;
revoke execute on function public.reset_circle_code(uuid) from public, anon;
revoke execute on function public.rename_circle(uuid, text) from public, anon;
revoke execute on function public.mark_circle_answered(uuid, text) from public, anon;
grant execute on function public.create_circle(text, text) to authenticated;
grant execute on function public.join_circle(text, text) to authenticated;
grant execute on function public.leave_circle(uuid) to authenticated;
grant execute on function public.remove_circle_member(uuid, uuid) to authenticated;
grant execute on function public.reset_circle_code(uuid) to authenticated;
grant execute on function public.rename_circle(uuid, text) to authenticated;
grant execute on function public.mark_circle_answered(uuid, text) to authenticated;

-- Push alerts ----------------------------------------------------------------------------
-- These follow the same "Prayer Wall alerts" switch as the wall, so one setting covers both.

create function app_private.send_circle_post_alert() returns trigger
language plpgsql security definer set search_path = '' as $$
declare
  circle_name text;
begin
  select c.name into circle_name from public.circles c where c.id = new.circle_id;
  perform app_private.push_to_users(
    array(select m.user_id from public.circle_members m where m.circle_id = new.circle_id and m.user_id <> new.user_id),
    new.display_name || ' asked ' || circle_name || ' for prayer',
    left(new.body, 120),
    jsonb_build_object('kind', 'circle', 'circle_id', new.circle_id, 'post_id', new.id)
  );
  return new;
end;
$$;

create trigger send_circle_post_alert after insert on public.circle_posts
  for each row execute function app_private.send_circle_post_alert();

-- "Someone in your circle prayed": at most one alert per request each hour.
create function app_private.send_circle_prayer_alert() returns trigger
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

create trigger send_circle_prayer_alert after insert on public.circle_prayers
  for each row execute function app_private.send_circle_prayer_alert();

create function app_private.send_circle_answered_alert() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  perform app_private.push_to_users(
    array(select w.user_id from public.circle_prayers w where w.post_id = new.id and w.user_id <> new.user_id),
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

create trigger send_circle_answered_alert after update of answered_at on public.circle_posts
  for each row when (old.answered_at is null and new.answered_at is not null)
  execute function app_private.send_circle_answered_alert();
