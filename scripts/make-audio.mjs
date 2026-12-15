#!/usr/bin/env node
/**
 * Voices every session in src/data/prayers.ts with three voices, adds calm pauses,
 * and writes one track per session and voice to assets/audio/voice/<voice>/<id>.m4a.
 * It also writes src/data/audio.ts with each track and the time each paragraph starts.
 *
 * Run from the repo root:   node scripts/make-audio.mjs
 * Needs ffmpeg, and fal.run access (the FAL_KEY env var, or a proxy that adds it).
 * Clips are cached in scripts/.audio-cache, so a second run only voices changed text.
 * A voice with any clip that could not be made is left out of src/data/audio.ts, and the
 * app hides it until a later run fills in the rest.
 */
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const ROOT = process.cwd();
const CACHE = join(ROOT, 'scripts/.audio-cache');
const OUT = join(ROOT, 'assets/audio/voice');
const SAMPLE_RATE = 24000;
const BYTES_PER_SECOND = SAMPLE_RATE * 2;
const CONCURRENCY = 8;
const RETRIES = 4;

/** Kokoro voices: warm American woman, calm American man, gentle British woman. */
const VOICES = {
  Grace: { model: 'fal-ai/kokoro/american-english', voice: 'af_heart' },
  Daniel: { model: 'fal-ai/kokoro/american-english', voice: 'am_michael' },
  Ruth: { model: 'fal-ai/kokoro/british-english', voice: 'bf_emma' },
};

/** Prayers leave room to pray along; sleep stories are read slower, with longer rests between lines. */
const PACE = {
  prayer: { speed: 0.92, gap: 8, breath: 10, lead: 1.2, tail: 15 },
  reflection: { speed: 0.92, gap: 8, breath: 10, lead: 1.2, tail: 15 },
  sleep: { speed: 0.82, gap: 3.5, breath: 8, lead: 2, tail: 10 },
};

const sessions = JSON.parse(
  execFileSync('npx', ['-y', 'tsx', '-e', "import { SESSIONS } from '@/data/prayers'; console.log(JSON.stringify(SESSIONS))"], { cwd: ROOT, encoding: 'utf8' }),
);

const sleep = (ms) => new Promise((done) => setTimeout(done, ms));

async function voiceClip(voiceName, text, speed) {
  const { model, voice } = VOICES[voiceName];
  const hash = createHash('sha1').update(`${model}|${voice}|${speed}|${text}`).digest('hex').slice(0, 16);
  const file = join(CACHE, voiceName, `${hash}.wav`);
  if (existsSync(file)) return file;
  mkdirSync(join(CACHE, voiceName), { recursive: true });
  for (let attempt = 1; attempt <= RETRIES; attempt += 1) {
    try {
      const response = await fetch(`https://fal.run/${model}`, {
        method: 'POST',
        headers: { Authorization: `Key ${process.env.FAL_KEY ?? 'proxy'}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: text, voice, speed }),
      });
      if (!response.ok) {
        const error = new Error(`${response.status} ${await response.text()}`);
        // Out of balance, bad key and similar: trying again will not help.
        if (response.status >= 400 && response.status < 500 && response.status !== 429) error.final = true;
        throw error;
      }
      const { audio } = await response.json();
      const wav = await fetch(audio.url);
      if (!wav.ok) throw new Error(`download ${wav.status}`);
      writeFileSync(file, Buffer.from(await wav.arrayBuffer()));
      return file;
    } catch (error) {
      if (attempt === RETRIES || error.final) throw error;
      await sleep(attempt * 2000);
    }
  }
  return file;
}

/** Decodes a clip to raw 16-bit mono samples at the shared rate. */
const pcm = (file) => execFileSync('ffmpeg', ['-v', 'error', '-i', file, '-f', 's16le', '-ac', '1', '-ar', `${SAMPLE_RATE}`, '-'], { maxBuffer: 1 << 28 });
const silence = (seconds) => Buffer.alloc(Math.round(seconds * SAMPLE_RATE) * 2);
const isBreath = (text) => /^(breathe|take a (slow|long|deep) breath|one more|again\.|once more)/i.test(text.trim());

async function runPool(jobs) {
  let next = 0;
  let done = 0;
  const worker = async () => {
    while (next < jobs.length) {
      const job = jobs[next];
      next += 1;
      await job();
      done += 1;
      if (done % 25 === 0 || done === jobs.length) console.log(`  voiced ${done}/${jobs.length}`);
    }
  };
  await Promise.all(Array.from({ length: CONCURRENCY }, worker));
}

async function main() {
  const clips = new Map();
  const failed = new Map();
  const jobs = [];
  for (const voiceName of Object.keys(VOICES)) {
    for (const session of sessions) {
      const pace = PACE[session.kind];
      session.body.forEach((text, index) => {
        jobs.push(async () => {
          try {
            clips.set(`${voiceName}|${session.id}|${index}`, await voiceClip(voiceName, text, pace.speed));
          } catch (error) {
            failed.set(voiceName, String(error.message ?? error).slice(0, 160));
          }
        });
      });
    }
  }
  console.log(`Voicing ${jobs.length} paragraphs…`);
  await runPool(jobs);

  const tracks = {};
  const ready = Object.keys(VOICES).filter((voiceName) => !failed.has(voiceName));
  for (const [voiceName, reason] of failed) console.log(`${voiceName}: skipped, some clips are missing (${reason})`);
  for (const voiceName of ready) {
    const dir = join(OUT, voiceName.toLowerCase());
    rmSync(dir, { recursive: true, force: true });
    mkdirSync(dir, { recursive: true });
    tracks[voiceName] = {};
    for (const session of sessions) {
      const pace = PACE[session.kind];
      const parts = [silence(pace.lead)];
      const cues = [];
      let bytes = parts[0].length;
      session.body.forEach((text, index) => {
        cues.push(Math.round((bytes / BYTES_PER_SECOND) * 10) / 10);
        const clip = pcm(clips.get(`${voiceName}|${session.id}|${index}`));
        const last = index === session.body.length - 1;
        const rest = silence(last ? pace.tail : isBreath(text) ? pace.breath : pace.gap);
        parts.push(clip, rest);
        bytes += clip.length + rest.length;
      });
      const raw = join(CACHE, 'track.raw');
      writeFileSync(raw, Buffer.concat(parts));
      const out = join(dir, `${session.id}.m4a`);
      execFileSync('ffmpeg', [
        '-v', 'error', '-y', '-f', 's16le', '-ar', `${SAMPLE_RATE}`, '-ac', '1', '-i', raw,
        '-af', 'loudnorm=I=-19:TP=-2:LRA=11', '-ar', `${SAMPLE_RATE}`, '-c:a', 'aac', '-b:a', '40k', '-movflags', '+faststart', out,
      ]);
      tracks[voiceName][session.id] = { cues, seconds: Math.round(bytes / BYTES_PER_SECOND) };
    }
    console.log(`${voiceName}: ${sessions.length} tracks`);
  }

  const lines = [
    '/* eslint-disable ts-patterns/no-magic-numbers -- generated by scripts/make-audio.mjs: track lengths and cue times in seconds */',
    '// Generated by scripts/make-audio.mjs. Do not edit by hand; change the text in prayers.ts and run the script again.',
    "import type { Voice } from '@/store/app';",
    '',
    'export type Track = { file: number; seconds: number; cues: number[] };',
    '',
    '/** Only voices with every clip recorded are listed. */',
    'export const VOICE_TRACKS: Partial<Record<Voice, Record<string, Track>>> = {',
  ];
  for (const voiceName of ready) {
    lines.push(`  ${voiceName}: {`);
    for (const session of sessions) {
      const track = tracks[voiceName][session.id];
      lines.push(`    '${session.id}': { file: require('../../assets/audio/voice/${voiceName.toLowerCase()}/${session.id}.m4a'), seconds: ${track.seconds}, cues: [${track.cues.join(', ')}] },`);
    }
    lines.push('  },');
  }
  lines.push('};', '');
  writeFileSync(join(ROOT, 'src/data/audio.ts'), lines.join('\n'));
  console.log('Wrote src/data/audio.ts');
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
