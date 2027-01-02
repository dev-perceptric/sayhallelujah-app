-- Ann runs a circle with Bob and Cat. Dan isn't in it. Mod is a moderator.
\set ann '''00000000-0000-0000-0000-00000000000a'''
\set bob '''00000000-0000-0000-0000-00000000000b'''
\set cat '''00000000-0000-0000-0000-00000000000c'''
\set dan '''00000000-0000-0000-0000-00000000000d'''
\set mod '''00000000-0000-0000-0000-00000000000e'''
\o /dev/null

create function public.check_that(label text, ok boolean) returns void language plpgsql as $$
begin
  if ok is not true then raise exception 'FAILED: %', label; end if;
  raise notice 'ok: %', label;
end;
$$;
create function public.pushes_to(who text) returns bigint language sql security definer as $$
  select count(*) from net.sent s, jsonb_array_elements(s.body) m where m ->> 'to' = 'ExpoPushToken[' || who || ']';
$$;

insert into auth.users values (:ann, null), (:bob, null), (:cat, null), (:dan, null), (:mod, 'mod@example.com');
insert into app_private.moderators values ('mod@example.com');
insert into public.push_tokens (token, user_id) values
  ('ExpoPushToken[ann]', :ann), ('ExpoPushToken[bob]', :bob), ('ExpoPushToken[cat]', :cat), ('ExpoPushToken[mod]', :mod);

set role authenticated;
set test.uid = :ann;
select public.create_circle('Family', 'Ann') as circle \gset
select invite_code as code from public.circles \gset
set test.uid = :bob;
select public.join_circle(:'code', 'Bob');
set test.uid = :cat;
select public.join_circle(:'code', 'Cat');
set test.uid = :bob;
insert into public.circle_posts (circle_id, display_name, body) values (:'circle', 'Bob', 'first');
select id as post from public.circle_posts where body = 'first' \gset

-- Reports
set test.uid = :dan;
select public.report_circle_post(:'post', 'Spam');
set test.uid = :bob;
select public.report_circle_post(:'post', 'Spam');
reset role;
select public.check_that('outsiders and authors cannot report', (select count(*) = 0 from public.circle_reports));
set role authenticated;
set test.uid = :ann;
select public.report_circle_post(:'post', 'Hurtful');
select public.report_circle_post(:'post', 'Hurtful');
select public.check_that('a reported request disappears for the reporter', (select count(*) = 0 from public.circle_posts));
select public.check_that('moderators get one alert per report', public.pushes_to('mod') = 1);
set test.uid = :cat;
select public.check_that('others still see it', (select count(*) = 1 from public.circle_posts));

do $$ begin
  perform public.circle_review_queue();
  raise exception 'FAILED: a member read the review queue';
exception when others then
  if sqlerrm <> 'not_moderator' then raise; end if;
end $$;
do $$ begin
  perform 1 from public.circle_reports;
  raise exception 'FAILED: a member read the reports';
exception when insufficient_privilege then null;
end $$;

set test.uid = :mod;
select public.check_that('the queue shows the report', (select body = 'first' and report_count = 1 and reasons = array['Hurtful'] from public.circle_review_queue()));
select public.moderate_circle_post(:'post', false);
select public.check_that('keeping it clears the queue', (select count(*) = 0 from public.circle_review_queue()));
set test.uid = :cat;
select public.check_that('a kept request stays', (select count(*) = 1 from public.circle_posts));
select public.report_circle_post(:'post', 'Spam');
set test.uid = :mod;
select public.check_that('a new report brings it back', (select count(*) = 1 from public.circle_review_queue()));
select public.moderate_circle_post(:'post', true);
set test.uid = :bob;
select public.check_that('a removed request is gone for everyone', (select count(*) = 0 from public.circle_posts));
insert into public.circle_posts (circle_id, display_name, body) values (:'circle', 'Bob', 'second');
select id as post from public.circle_posts where body = 'second' \gset
set test.uid = :mod;
select public.moderate_circle_post(:'post', true);
set test.uid = :bob;
select public.check_that('moderators cannot remove what nobody reported', (select count(*) = 1 from public.circle_posts));

-- Blocks
set test.uid = :dan;
select public.block_circle_member(:'circle', :bob);
select public.check_that('outsiders cannot block', (select count(*) = 0 from public.circle_blocks));
set test.uid = :cat;
select public.block_circle_member(:'circle', :cat);
select public.block_circle_member(:'circle', :bob);
select public.check_that('the block keeps the name', (select display_name = 'Bob' from public.circle_blocks));
select public.check_that('requests from a blocked person disappear', (select count(*) = 0 from public.circle_posts));
select public.check_that('the Prayer Wall list is untouched', (select count(*) = 0 from public.user_blocks));
set test.uid = :bob;
select public.check_that('a blocked person is never told', (select count(*) = 0 from public.circle_blocks));
select public.pushes_to('ann') as ann_before, public.pushes_to('cat') as cat_before \gset
insert into public.circle_posts (circle_id, display_name, body) values (:'circle', 'Bob', 'third');
select public.check_that('people who blocked the author get no alert', public.pushes_to('cat') = :cat_before);
select public.check_that('the others do', public.pushes_to('ann') = :ann_before + 1);
set test.uid = :cat;
insert into public.circle_posts (circle_id, display_name, body) values (:'circle', 'Cat', 'from cat');
select id as post from public.circle_posts where body = 'from cat' \gset
set test.uid = :bob;
insert into public.circle_prayers (post_id) values (:'post');
select public.check_that('no prayer alert from a blocked person', public.pushes_to('cat') = :cat_before);
set test.uid = :ann;
insert into public.circle_prayers (post_id) values (:'post');
select public.check_that('a prayer alert from anyone else', public.pushes_to('cat') = :cat_before + 1);
set test.uid = :bob;
select public.leave_circle(:'circle');
set test.uid = :ann;
select public.block_circle_member(:'circle', :bob);
select public.check_that('someone who left can be blocked too', (select count(*) = 1 from public.circle_blocks));
set test.uid = :cat;
delete from public.circle_blocks where blocked_id = :bob;
select public.check_that('unblocking brings requests back', (select count(*) = 2 from public.circle_posts where display_name = 'Bob'));
