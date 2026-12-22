"""Voices missing clips on this computer with Kokoro, the same free model fal.ai runs, so it costs nothing.

  python3 -m venv .venv && .venv/bin/pip install kokoro-onnx soundfile
  Download kokoro-v1.0.onnx and voices-v1.0.bin from
  https://github.com/thewh1teagle/kokoro-onnx/releases/tag/model-files-v1.0

  node scripts/make-audio.mjs --new --missing > /tmp/clips.json
  .venv/bin/python scripts/voice-local.py /tmp/clips.json <folder with the two model files>
  node scripts/make-audio.mjs --new
"""
import json
import sys
from pathlib import Path

import soundfile
from kokoro_onnx import Kokoro

clips = json.loads(Path(sys.argv[1]).read_text())
models = Path(sys.argv[2])
kokoro = Kokoro(str(models / "kokoro-v1.0.onnx"), str(models / "voices-v1.0.bin"))
for number, clip in enumerate(clips, 1):
    file = Path(clip["file"])
    if file.exists():
        continue
    language = "en-gb" if clip["voice"].startswith("b") else "en-us"
    samples, rate = kokoro.create(clip["text"], voice=clip["voice"], speed=clip["speed"], lang=language)
    file.parent.mkdir(parents=True, exist_ok=True)
    soundfile.write(file, samples, rate)
    if number % 25 == 0 or number == len(clips):
        print(f"voiced {number}/{len(clips)}", flush=True)
