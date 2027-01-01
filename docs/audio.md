# Spoken prayers and sleep stories

Every prayer and sleep story is recorded in each voice and bundled with the app, so it plays offline,
with the screen locked, and from the lock screen controls.

## Where things live

- Text: `src/data/prayers.ts` and `src/data/sleepScripts.ts` (sleep stories). `topicPrayers.ts`, `dailyPrayers.ts`
  (mornings and evenings) and `nowPrayers.ts` (one-minute prayers) sit next to them. One paragraph = one cue.
- Recordings: `assets/audio/voice/<voice>/<session>.m4a`, made by `scripts/make-audio.mjs`.
- Cue times and lengths: `src/data/audio.ts`, written by the same script. Don't edit it by hand.
- Background loops: `assets/audio/bg/*.m4a`, made by `scripts/make-loops.sh`. Mixing levels are in `src/data/sounds.ts`.

## Voices

| App name | ElevenLabs voice | Face |
| --- | --- | --- |
| Sarah | `Sarah`, Multilingual v2 | `assets/voices/sarah.webp` |
| Brian | `Brian`, Multilingual v2 | `assets/voices/brian.webp` |

Both the voices and the faces are AI-made, and the voice picker (`src/app/voice.tsx`) says so. Names, faces and
descriptions are in `src/data/voices.ts`. A voice only shows in the app once every clip for it exists.

To record, run:

```bash
NODE_USE_ENV_PROXY=1 node scripts/make-audio.mjs
```

On a computer without the proxy, set `FAL_KEY` first. It costs $0.10 per 1,000 characters for each voice, or about
$9.30 for everything in both voices. Clips are cached in `scripts/.audio-cache` (ignored by git), so a second run on the
same computer only pays for lines that changed and the lines next to them.

## Adding new prayers

The player only opens a prayer that has a recording. This keeps every recording the app has and makes the missing ones:

```bash
NODE_USE_ENV_PROXY=1 node scripts/make-audio.mjs --new
```

In evening reflections, a line that ends with a question is followed by a longer pause, so people have time to think.

## Changing the text

Edit the paragraphs, run the script again, then set each session's `minutes` in `prayers.ts` to the
new length (the script prints nothing for this; read `seconds` in `src/data/audio.ts` and round up).
