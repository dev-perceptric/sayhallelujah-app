-- The few parts of Supabase the migrations lean on. Push messages land in net.sent instead of going out.
create role anon;
create role authenticated;
create role service_role bypassrls;
create schema auth;
create schema extensions;
create schema net;
create table auth.users (id uuid primary key, email text);
create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('test.uid', true), '')::uuid $$;
grant usage on schema auth, public to anon, authenticated;
create table net.sent (body jsonb);
create function net.http_post(url text, body jsonb, headers jsonb) returns bigint
language sql as $$ insert into net.sent values (body); select 1::bigint $$;
