# Spoken prayers and sleep stories

Every prayer and sleep story is recorded in each voice and bundled with the app, so it plays offline,
with the screen locked, and from the lock screen controls.

## Where things live

- Text: `src/data/prayers.ts` (prayers) and `src/data/sleepScripts.ts` (sleep stories). One paragraph = one cue.
- Recordings: `assets/audio/voice/<voice>/<session>.m4a`, made by `scripts/make-audio.mjs`.
- Cue times and lengths: `src/data/audio.ts`, written by the same script. Don't edit it by hand.
- Background loops: `assets/audio/bg/*.m4a`, made by `scripts/make-loops.sh`. Mixing levels are in `src/data/sounds.ts`.

## Voices

| App name | Model voice |
| --- | --- |
| Grace | Kokoro `af_heart` (American) |
| Daniel | Kokoro `am_michael` (American) |
| Ruth | Kokoro `bf_emma` (British) |

A voice only shows in the app once every clip for it exists. **Ruth is not finished yet**: the fal.ai
balance ran out partway. To finish her, top up fal.ai and run:

```bash
NODE_USE_ENV_PROXY=1 node scripts/make-audio.mjs
```

Clips are cached in `scripts/.audio-cache` (ignored by git), so only Ruth's missing lines get voiced.
On a computer without the proxy, set `FAL_KEY` first. It costs about 2 cents per 1,000 characters.

## Changing the text

Edit the paragraphs, run the script again, then set each session's `minutes` in `prayers.ts` to the
new length (the script prints nothing for this; read `seconds` in `src/data/audio.ts` and round up).
