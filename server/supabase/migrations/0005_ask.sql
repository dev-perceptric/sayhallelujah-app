-- The Bible guide (AI chat). Only counts are kept here: who asked how many questions on which day.
-- What people write is never stored.

-- One row. Change it in Studio with, for example:
--   update app_private.ask_settings set mode = 'everyone';
-- mode: 'off' hides the guide, 'testers' shows it to people on the moderators list, 'everyone' opens it.
create table app_private.ask_settings (
  only_row boolean primary key default true check (only_row),
  mode text not null default 'testers' check (mode in ('off', 'testers', 'everyone')),
  free_daily integer not null default 3 check (free_daily >= 0),
  plus_daily integer not null default 50 check (plus_daily >= 0),
  -- A ceiling for everyone together, so a flood of fake accounts can't run up the bill.
  all_daily integer not null default 5000 check (all_daily >= 0)
);
insert into app_private.ask_settings default values;

create table app_private.ask_usage (
  user_id uuid not null references auth.users (id) on delete cascade,
  day date not null default (now() at time zone 'utc')::date,
  questions integer not null default 0,
  primary key (user_id, day)
);

create table app_private.ask_totals (
  day date primary key default (now() at time zone 'utc')::date,
  questions integer not null default 0
);

create function app_private.ask_open(person uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select case s.mode
    when 'everyone' then true
    when 'testers' then exists (
      select 1 from auth.users u join app_private.moderators m on m.email = lower(u.email) where u.id = person
    )
    else false
  end
  from app_private.ask_settings s;
$$;

-- The app asks this to decide whether to show the guide at all.
create function public.ask_is_open() returns boolean
language sql stable security definer set search_path = '' as $$
  select app_private.ask_open(auth.uid());
$$;

-- Counts one question, or says why not. Only the ask function calls it, with the service key.
create function public.ask_take(person uuid, plus boolean) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  settings app_private.ask_settings;
  today date := (now() at time zone 'utc')::date;
  daily integer;
  used integer;
  total integer;
begin
  if not app_private.ask_open(person) then
    return jsonb_build_object('result', 'off', 'left', 0);
  end if;
  select * into settings from app_private.ask_settings;
  daily := case when plus then settings.plus_daily else settings.free_daily end;

  -- The row locks make two questions at the same moment wait for each other.
  insert into app_private.ask_totals (day) values (today) on conflict do nothing;
  select questions into total from app_private.ask_totals where day = today for update;
  insert into app_private.ask_usage (user_id, day) values (person, today) on conflict do nothing;
  select questions into used from app_private.ask_usage where user_id = person and day = today;

  if used >= daily then
    return jsonb_build_object('result', 'limit', 'left', 0);
  end if;
  if total >= settings.all_daily then
    return jsonb_build_object('result', 'busy', 'left', daily - used);
  end if;
  update app_private.ask_usage set questions = questions + 1 where user_id = person and day = today;
  update app_private.ask_totals set questions = questions + 1 where day = today;
  return jsonb_build_object('result', 'ok', 'left', daily - used - 1);
end;
$$;

-- Used when OpenAI didn't answer, so the person keeps their question.
create function public.ask_give_back(person uuid) returns void
language sql security definer set search_path = '' as $$
  update app_private.ask_usage set questions = greatest(questions - 1, 0)
  where user_id = person and day = (now() at time zone 'utc')::date;
$$;

revoke execute on function app_private.ask_open(uuid) from public, anon, authenticated;
revoke execute on function public.ask_is_open() from public;
revoke execute on function public.ask_take(uuid, boolean) from public, anon, authenticated;
revoke execute on function public.ask_give_back(uuid) from public, anon, authenticated;
grant execute on function public.ask_is_open() to anon, authenticated;
grant execute on function public.ask_take(uuid, boolean) to service_role;
grant execute on function public.ask_give_back(uuid) to service_role;
