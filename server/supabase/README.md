# SayHallelujah Supabase (self-hosted on OVH)

One Supabase stack for SayHallelujah, on the same OVH server as the other apps (149.56.19.140), served at `https://db.sayhallelujah.app` through Caddy.

## 1. DNS (Namecheap)

Add an A record for `sayhallelujah.app`:

| Type | Host | Value | TTL |
|------|------|-------|-----|
| A | `db` | `149.56.19.140` | Automatic |

## 2. Run the setup on the server

From your Mac, inside this repo:

```bash
scp -r server/supabase <you>@149.56.19.140:~/sayhallelujah-supabase
ssh <you>@149.56.19.140 'sudo bash ~/sayhallelujah-supabase/setup.sh'
```

The script:

- puts the stack next to your other Supabase stacks (or in `/opt/supabase/sayhallelujah`)
- makes fresh secrets on the server (they never leave it)
- gives every container a `-sayhallelujah` name and picks free ports, so nothing clashes with your other stacks
- binds the API and Postgres to `127.0.0.1` only, so the outside world reaches it through Caddy and HTTPS
- turns on anonymous sign-in (the app signs people in without a form)
- applies the SQL files in `migrations/`
- adds `db.sayhallelujah.app` to your Caddyfile and reloads Caddy
- prints the URL and the public key for the app

Run it again any time. It keeps secrets and data and only applies new migrations.

## What the database has

`migrations/0001_prayer_wall.sql`:

- `wall_posts`: prayer requests. New posts are `pending` until you approve them. Readers never see who wrote a post.
- `wall_prayers`: "I prayed" taps. Keeps `prayer_count` up to date.
- `wall_reports`: three reports hide a post until you review it.
- `user_blocks` and `block_author(post_id)`: hide a person's posts without revealing who they are.
- `delete_my_account()`: Apple requires in-app account deletion.
- Limits: blocked words and 5 posts a day per person.

## Moderating

In Studio, open the SQL editor:

```sql
select * from app_private.moderation_queue;
update public.wall_posts set status = 'approved' where id = '...';
update public.wall_posts set status = 'rejected' where id = '...';
```

## Still to do

- SMTP (for example Resend) before turning on email sign-in
- Sign in with Apple keys
- Nightly backups of the Postgres volume
