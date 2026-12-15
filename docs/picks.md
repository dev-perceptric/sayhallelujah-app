# Watch and Listen

Hand-picked worship songs and faith films in Library, grouped by topic.

- **Songs** come from Apple's free catalog (iTunes Search API): cover art, a 30-second preview that plays
  in the app, and links to Apple Music and Spotify. Apple allows this as long as each preview links to the full song.
- **Films** have no Apple data (Apple's catalog no longer returns movies), so each sits on one of the app's
  photos and links to a trailer search on YouTube and a where-to-watch search on JustWatch.

## Changing the list

**Without an app update:** after `sudo bash setup.sh` applies `0003_picks.sql`, open Supabase Studio,
Table Editor, `picks`. Set `active` to false to hide a pick, or change `sort` to reorder. The app uses the
server list when it has rows and falls back to the list built into the app.

**In the app itself:** edit `scripts/picks.json` (Apple track ids for songs), then run:

```bash
NODE_USE_ENV_PROXY=1 node scripts/make-picks.mjs
```

That rewrites `src/data/picks.ts` and `server/supabase/migrations/0003_picks.sql`. If 0003 is already on
the server, put new rows in a new migration file instead.
