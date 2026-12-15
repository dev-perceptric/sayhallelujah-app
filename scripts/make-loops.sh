#!/usr/bin/env bash
# Makes the background sound loops in assets/audio/bg with Stable Audio Open on fal.run,
# then crossfades each clip's end into its start so it repeats without a seam.
# Usage: scripts/make-loops.sh            (all three)
#        scripts/make-loops.sh loop-only  (reuse the clips already in scripts/.audio-cache/bg)
# Needs ffmpeg, curl and python3, and fal.run access (FAL_KEY, or a proxy that adds it).
set -euo pipefail

CACHE=scripts/.audio-cache/bg
OUT=assets/audio/bg
FADE=5
mkdir -p "$CACHE" "$OUT"

# name | prompt | start second | end second (the choir clip fades out early, so it stops at 34)
LOOPS=(
  "piano|slow gentle solo piano, soft sustained chords, peaceful hymn-like ambient, lullaby, calm, no drums, no vocals, reverb|1|44"
  "rain|gentle steady rain falling on leaves and a roof at night, soft, calm, no thunder, no music|0|45"
  "choir|distant soft choir humming sustained chords, sacred ambient, cathedral reverb, slow, peaceful, no words, no drums|0|34"
)

for entry in "${LOOPS[@]}"; do
  IFS='|' read -r name prompt start end <<<"$entry"
  if [ "${1:-}" != "loop-only" ] || [ ! -f "$CACHE/$name.wav" ]; then
    body=$(python3 -c 'import json,sys; print(json.dumps({"prompt": sys.argv[1], "seconds_total": 45, "steps": 100}))' "$prompt")
    url=$(curl -s -m 300 -X POST https://fal.run/fal-ai/stable-audio -H "Authorization: Key ${FAL_KEY:-proxy}" \
      -H "Content-Type: application/json" -d "$body" | python3 -c 'import json,sys; print(json.load(sys.stdin)["audio_file"]["url"])')
    curl -s -o "$CACHE/$name.wav" "$url"
  fi
  # Body runs from start+FADE to end; its last FADE seconds blend into start..start+FADE,
  # so the loop ends exactly where it begins.
  ffmpeg -v error -y -i "$CACHE/$name.wav" -i "$CACHE/$name.wav" -filter_complex \
    "[0]atrim=start=$((start + FADE)):end=$end,asetpts=PTS-STARTPTS[body];[1]atrim=start=$start:end=$((start + FADE)),asetpts=PTS-STARTPTS[head];[body][head]acrossfade=d=$FADE:c1=tri:c2=tri,loudnorm=I=-23:TP=-3[out]" \
    -map "[out]" -ar 44100 -c:a aac -b:a 64k -movflags +faststart "$OUT/$name.m4a"
  echo "$name: $(ffprobe -v error -show_entries format=duration -of csv=p=0 "$OUT/$name.m4a")s"
done
