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
rsync -a server/supabase/ <you>@149.56.19.140:sayhallelujah-supabase/
ssh -t <you>@149.56.19.140 'sudo bash ~/sayhallelujah-supabase/setup.sh'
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

## Sign-in (Apple and email codes)

The script turns on:

- **Sign in with Apple** for the app (`app.sayhallelujah`) and for Expo Go (`host.exp.Exponent`). The app uses Apple's native sheet, so no Apple secret key is needed.
- **Email codes**: a 6-digit code instead of a link, sent through Amazon SES from `hello@sayhallelujah.app`. The template is `email-templates/code.html`, served to Auth by a small `email-templates` container.
- **Linking**, so a guest account can be saved with Apple or email and keep its posts.

Before email codes work:

1. In the SES console, in the region your other apps use, go to **Identities** and add the domain `sayhallelujah.app` with Easy DKIM.
2. Add the 3 DKIM CNAME records SES shows you in Namecheap. Wait until SES shows the domain as verified.
3. Run the setup. It finds the SES login your other Supabase stacks on this server use (Omniscient, Claritia) and reuses it, so the login never leaves the server. If it finds none, it asks for the region and an SES SMTP login instead:

```bash
ssh -t <you>@149.56.19.140 'sudo bash ~/sayhallelujah-supabase/setup.sh'
```

To change the SMTP login later, run it with `SES_SMTP_RESET=1` in front of `bash`.

## The Bible guide (Ask)

`functions/ask` answers questions in the app through OpenAI. `guide.ts` holds its instructions, and `library.json` lists the plans and prayers it can suggest. Nothing people write is stored or logged on this server. The database only counts how many questions each person asked today.

To set it up, run the setup with `ssh -t`, so it can ask for two keys:

- **OpenAI API key.** Make one for this app alone, in its own OpenAI project. Then set a monthly budget for that project, so a busy month can't surprise you.
- **RevenueCat public iOS key** (starts with `appl_`). Without it, people with Plus get the free limit.

To change a key later, run it with `OPENAI_RESET=1` in front of `bash`.

It starts in testing mode: only people in `app_private.moderators` see the Ask button. Change that in Studio's SQL editor:

```sql
update app_private.ask_settings set mode = 'everyone';  -- or 'testers', or 'off'
update app_private.ask_settings set free_daily = 5, plus_daily = 50, all_daily = 5000;
select * from app_private.ask_totals order by 1 desc limit 30;
```

`all_daily` is a ceiling for everyone together. Questions stop for the day once it's reached.

Before opening it to everyone, go through the list in `docs/bible-guide.md`.

## Still to do

- Before launch: revoke Apple tokens when someone deletes an account. Apple asks for this, and it needs the Apple signing key (.p8).
- Nightly backups of the Postgres volume
