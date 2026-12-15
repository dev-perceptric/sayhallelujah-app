-- Account sync, moderators, answered prayers and push alerts for the SayHallelujah app.

create extension if not exists pg_net with schema extensions;

-- Shared helpers ----------------------------------------------------------------

create function app_private.has_blocked_word(value text) returns boolean
language sql stable security definer set search_path = '' as $$
  select coalesce(value, '') <> '' and exists (
    select 1 from app_private.blocked_words w where value ~* ('\m' || w.word)
  );
$$;

create function app_private.touch_updated_at() returns trigger
language plpgsql set search_path = '' as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

-- Account sync --------------------------------------------------------------------
-- One row per saved account: streak, private prayers, journal, notes and settings.
-- The app merges it with what is on the phone, so a new phone picks up where the old one left off.

create table public.user_state (
  user_id uuid primary key default auth.uid() references auth.users (id) on delete cascade,
  data jsonb not null check (jsonb_typeof(data) = 'object' and pg_column_size(data) < 2000000),
  updated_at timestamptz not null default now()
);

alter table public.user_state enable row level security;

create policy "read own state" on public.user_state
  for select to authenticated using (user_id = (select auth.uid()));
create policy "create own state" on public.user_state
  for insert to authenticated with check (user_id = (select auth.uid()));
create policy "update own state" on public.user_state
  for update to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

revoke all on public.user_state from anon, authenticated;
grant select on public.user_state to authenticated;
grant insert (data) on public.user_state to authenticated;
grant update (data) on public.user_state to authenticated;

create trigger touch_user_state before update on public.user_state
  for each row execute function app_private.touch_updated_at();

-- Moderators ----------------------------------------------------------------------
-- Add yourself with:
--   insert into app_private.moderators (email) values ('you@example.com');
-- Then sign in with that email in the app to see the review queue.

create table app_private.moderators (
  email text primary key check (email = lower(btrim(email)))
);

create function public.is_moderator() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from auth.users u
    join app_private.moderators m on m.email = lower(u.email)
    where u.id = auth.uid()
  );
$$;

create function public.moderation_queue()
returns table (
  id uuid, display_name text, topic public.wall_topic, body text, status public.post_status,
  report_count integer, prayer_count integer, created_at timestamptz, reasons text[]
)
language plpgsql stable security definer set search_path = '' as $$
begin
  if not public.is_moderator() then
    raise exception 'not_moderator';
  end if;
  return query
    select p.id, p.display_name, p.topic, p.body, p.status, p.report_count, p.prayer_count, p.created_at,
      array(select distinct r.reason from public.wall_reports r where r.post_id = p.id and r.reason is not null)
    from public.wall_posts p
    where p.status in ('pending', 'hidden')
    order by p.created_at
    limit 100;
end;
$$;

create function public.moderate_post(post_id uuid, new_status public.post_status) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not public.is_moderator() then
    raise exception 'not_moderator';
  end if;
  update public.wall_posts p set status = moderate_post.new_status where p.id = moderate_post.post_id;
end;
$$;

revoke execute on function public.is_moderator() from public, anon;
revoke execute on function public.moderation_queue() from public, anon;
revoke execute on function public.moderate_post(uuid, public.post_status) from public, anon;
grant execute on function public.is_moderator() to authenticated;
grant execute on function public.moderation_queue() to authenticated;
grant execute on function public.moderate_post(uuid, public.post_status) to authenticated;

-- Answered prayers ----------------------------------------------------------------

alter table public.wall_posts
  add column answered_at timestamptz,
  add column answer_note text check (char_length(answer_note) <= 300),
  add column last_prayer_alert_at timestamptz;

grant select (answered_at, answer_note) on public.wall_posts to authenticated;

create function public.mark_answered(post_id uuid, note text default null) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if app_private.has_blocked_word(note) then
    raise exception 'post_blocked' using hint = 'Please reword your note.';
  end if;
  update public.wall_posts p
  set answered_at = coalesce(p.answered_at, now()),
      answer_note = nullif(btrim(coalesce(mark_answered.note, '')), '')
  where p.id = mark_answered.post_id and p.user_id = auth.uid();
end;
$$;

revoke execute on function public.mark_answered(uuid, text) from public, anon;
grant execute on function public.mark_answered(uuid, text) to authenticated;

-- Push tokens ---------------------------------------------------------------------

create table public.push_tokens (
  token text primary key check (token ~ '^Expo(nent)?PushToken\[.+\]$'),
  user_id uuid not null references auth.users (id) on delete cascade,
  wall_alerts boolean not null default true,
  updated_at timestamptz not null default now()
);

alter table public.push_tokens enable row level security;
revoke all on public.push_tokens from anon, authenticated;

-- A phone can move between accounts, so a token always belongs to whoever registered it last.
create function public.register_push_token(token text, wall_alerts boolean) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null then
    raise exception 'not_signed_in';
  end if;
  insert into public.push_tokens (token, user_id, wall_alerts)
  values (register_push_token.token, auth.uid(), register_push_token.wall_alerts)
  on conflict on constraint push_tokens_pkey do update
    set user_id = excluded.user_id, wall_alerts = excluded.wall_alerts, updated_at = now();
end;
$$;

create function public.remove_push_token(token text) returns void
language sql security definer set search_path = '' as $$
  delete from public.push_tokens t where t.token = remove_push_token.token and t.user_id = auth.uid();
$$;

revoke execute on function public.register_push_token(text, boolean) from public, anon;
revoke execute on function public.remove_push_token(text) from public, anon;
grant execute on function public.register_push_token(text, boolean) to authenticated;
grant execute on function public.remove_push_token(text) to authenticated;

-- Sends through the Expo push service, 100 messages per request.
-- A failure here never blocks the prayer, post or answer that caused it.
create function app_private.push_to_users(
  users uuid[], title text, body text, data jsonb, wall_only boolean default true
) returns void
language plpgsql security definer set search_path = '' as $$
declare
  messages jsonb;
  batch integer;
begin
  select coalesce(jsonb_agg(jsonb_build_object(
    'to', t.token, 'title', push_to_users.title, 'body', push_to_users.body,
    'data', push_to_users.data, 'sound', 'default'
  )), '[]'::jsonb)
  into messages
  from public.push_tokens t
  where t.user_id = any (push_to_users.users) and (t.wall_alerts or not push_to_users.wall_only);

  for batch in 0 .. (jsonb_array_length(messages) - 1) / 100 loop
    exit when jsonb_array_length(messages) = 0;
    perform net.http_post(
      url := 'https://exp.host/--/api/v2/push/send',
      body := (select coalesce(jsonb_agg(m), '[]'::jsonb) from (
        select m from jsonb_array_elements(messages) with ordinality as e(m, n)
        where n > batch * 100 and n <= (batch + 1) * 100
      ) chunk),
      headers := '{"Content-Type": "application/json", "Accept": "application/json"}'::jsonb
    );
  end loop;
exception when others then
  raise warning 'push failed: %', sqlerrm;
end;
$$;

-- "Someone prayed for you": at most one alert per request each hour.
create function app_private.send_prayer_alert() returns trigger
language plpgsql security definer set search_path = '' as $$
declare
  author uuid;
  total integer;
  last_alert timestamptz;
begin
  select p.user_id, p.prayer_count, p.last_prayer_alert_at into author, total, last_alert
  from public.wall_posts p where p.id = new.post_id;
  if author is null or author = new.user_id or last_alert > now() - interval '1 hour' then
    return new;
  end if;
  update public.wall_posts set last_prayer_alert_at = now() where id = new.post_id;
  perform app_private.push_to_users(
    array[author],
    'Someone prayed for you 🙏',
    case when total > 1 then total || ' people have prayed for your request.'
         else 'A person on the Prayer Wall just prayed for your request.' end,
    jsonb_build_object('kind', 'wall', 'post_id', new.post_id)
  );
  return new;
end;
$$;

-- Runs after count_prayers, so the total already includes this prayer.
create trigger send_prayer_alert after insert on public.wall_prayers
  for each row execute function app_private.send_prayer_alert();

-- "God answered this": tells everyone who prayed.
create function app_private.send_answered_alert() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  perform app_private.push_to_users(
    array(select w.user_id from public.wall_prayers w where w.post_id = new.id and w.user_id <> new.user_id),
    'God answered this 🙌',
    coalesce(
      new.answer_note,
      'A request you prayed for was answered: "' || left(new.body, 80) || case when char_length(new.body) > 80 then '…"' else '"' end
    ) || ' Thank you for praying.',
    jsonb_build_object('kind', 'wall', 'post_id', new.id)
  );
  return new;
end;
$$;

create trigger send_answered_alert after update of answered_at on public.wall_posts
  for each row when (old.answered_at is null and new.answered_at is not null)
  execute function app_private.send_answered_alert();

-- New requests wait for review. Tell the moderators.
create function app_private.send_review_alert() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  perform app_private.push_to_users(
    array(select u.id from auth.users u join app_private.moderators m on m.email = lower(u.email)),
    'New request to review 🕊️',
    left(new.body, 120),
    jsonb_build_object('kind', 'review', 'post_id', new.id),
    false
  );
  return new;
end;
$$;

create trigger send_review_alert after insert on public.wall_posts
  for each row execute function app_private.send_review_alert();

-- Blocked people ---------------------------------------------------------------------

-- Keep the name the person used, so the Blocked list can show who it is.
alter table public.user_blocks
  add column display_name text check (char_length(display_name) between 1 and 40);

create or replace function public.block_author(post_id uuid) returns void
language plpgsql security definer set search_path = '' as $$
declare
  author uuid;
  author_name text;
begin
  select p.user_id, p.display_name into author, author_name
  from public.wall_posts p where p.id = block_author.post_id;
  if author is null or author = auth.uid() then
    return;
  end if;
  insert into public.user_blocks (blocker_id, blocked_id, display_name)
  values (auth.uid(), author, author_name)
  on conflict on constraint user_blocks_pkey do update set display_name = excluded.display_name;
end;
$$;
