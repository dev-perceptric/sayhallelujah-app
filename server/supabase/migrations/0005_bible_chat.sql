-- Ask the Bible: counts questions so nobody can run up the AI bill.
-- Only the number of questions is kept, never what people write.

create table app_private.chat_usage (
  user_id uuid not null references auth.users (id) on delete cascade,
  day date not null default current_date,
  questions integer not null default 1,
  primary key (day, user_id)
);

create index chat_usage_user on app_private.chat_usage (user_id);

-- Counts one question for the signed-in person. Called by the bible-chat function before it asks the AI.
-- Guest accounts are free to make, so there is also a limit for everyone together.
create function public.use_chat_question() returns void
language plpgsql security definer set search_path = '' as $$
declare
  person_limit constant integer := 20;
  everyone_limit constant integer := 2000;
begin
  if (select coalesce(sum(u.questions), 0) from app_private.chat_usage u where u.day = current_date) >= everyone_limit then
    raise exception 'chat_busy';
  end if;

  insert into app_private.chat_usage as u (user_id) values (auth.uid())
  on conflict (day, user_id) do update set questions = u.questions + 1
    where u.questions < person_limit;
  if not found then
    raise exception 'chat_limit';
  end if;
end;
$$;

revoke execute on function public.use_chat_question() from public, anon;
grant execute on function public.use_chat_question() to authenticated;
