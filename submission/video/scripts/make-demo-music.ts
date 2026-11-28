// Background music of the demo video (M28): Ghostel's own floor themes (apps/web/src/ui/scores.ts), played offline
// with the instrument and accompaniment recipes of the app's music player (apps/web/src/ui/music.ts), section by
// section along the demo timeline, with crossfades, soft wind and a whoosh into every chapter card.
// The composition ducks it under the voice (Demo.tsx); this file is the full-level bed.
//
//   pnpm --filter @ghostel/video music:demo   → public/demo-music.wav

import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { SCORES, frequency, type Bar, type Score, type ThemeId } from "../../../apps/web/src/ui/scores.ts";
import { buildTimeline, type Captions } from "../src/demo/timeline.ts";
import { FPS, INTRO } from "../src/timeline.ts";
import { Biquad, Mix, SR, boom, envelope, master, reverseWhoosh, tone, wav, wave, wind } from "./synth.ts";

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, "..");
const timeline = buildTimeline(JSON.parse(readFileSync(join(root, "src", "demo", "captions.json"), "utf8")) as Captions);

/** The music file starts here (absolute video seconds); Demo.tsx starts its audio at the same frame. */
const OFFSET = (INTRO.frames - 20) / FPS;
const at = (frame: number) => frame / FPS - OFFSET;
const LENGTH = at(timeline.outroStart) + 1.5;

// ---------- the app's instruments, offline ----------

interface Voice {
  mix: Mix;
  gain: number;
  lastLead: number;
}

function lead(v: Voice, score: Score, f: number, t: number, length: number): void {
  const g = v.gain;
  const m = v.mix;
  switch (score.lead) {
    case "musicbox":
      tone(m, t, f, "sine", 0.5 * g, 0.004, 1.8, 0.1, 0.45);
      tone(m, t, f * 2, "sine", 0.16 * g, 0.003, 0.5, 0.1, 0.45);
      tone(m, t, f * 5.4, "sine", 0.05 * g, 0.002, 0.15, 0.1, 0.45);
      break;
    case "harpsichord": {
      // Saw plus square an octave up through a low-pass that closes from 3200 to 700 Hz.
      const lp = new Biquad("lowpass");
      let p1 = 0;
      let p2 = 0;
      const decay = Math.min(1.1, length + 0.3);
      m.render(
        t,
        1.25,
        (x, i) => {
          if (i % 32 === 0) lp.set(3200 * (700 / 3200) ** Math.min(1, x / 0.6), 0.7);
          p1 += f / SR;
          p2 += (2 * f) / SR;
          const raw = wave("saw", p1) * (x < 1.2 ? 1 : 0) + wave("square", p2) * (x < 0.4 ? 1 : 0);
          return lp.run(raw) * envelope(x, 0.28 * g, 0.003, decay);
        },
        0.1,
        0.4,
      );
      break;
    }
    case "celesta":
      tone(m, t, f, "triangle", 0.45 * g, 0.005, 2.4, 0.1, 0.55);
      tone(m, t, f * 4, "sine", 0.12 * g, 0.003, 0.9, 0.1, 0.55);
      break;
    case "theremin": {
      const from = v.lastLead || f;
      let phase = 0;
      const total = length + 0.3;
      m.render(
        t,
        total,
        (x) => {
          const freq = (from * (f / from) ** Math.min(1, x / 0.16)) * (1 + 0.012 * Math.sin(2 * Math.PI * 5.6 * x));
          phase += freq / SR;
          const hold = Math.max(0.2, length - 0.3);
          const env = x < 0.18 ? 0.0001 * (0.32 / 0.0001) ** (x / 0.18) : x < hold ? 0.32 : 0.32 * (0.0001 / 0.32) ** Math.min(1, (x - hold) / (length + 0.25 - hold));
          return wave("sine", phase) * env * g;
        },
        0.1,
        0.5,
      );
      break;
    }
    case "vibraphone": {
      let phase = 0;
      m.render(
        t,
        1.6,
        (x) => {
          phase += f / SR;
          const trem = 1 + 0.35 * Math.sin(2 * Math.PI * 5.2 * x);
          return wave("sine", phase) * envelope(x, 0.38 * g, 0.004, 1.5) * trem;
        },
        0.1,
        0.45,
      );
      tone(m, t, f * 4, "sine", 0.1 * g, 0.003, 0.4, 0.1, 0.45);
      break;
    }
  }
  v.lastLead = f;
}

const pluck = (v: Voice, f: number, t: number, length: number, peak: number) => tone(v.mix, t, f, "sine", peak * v.gain, 0.004, length, -0.25, 0.35);
const bass = (v: Voice, f: number, t: number, length: number, peak: number) => tone(v.mix, t, f, "triangle", peak * v.gain, 0.01, length, -0.1, 0.25);

function padChord(v: Voice, f: number, t: number, length: number): void {
  const lp = new Biquad("lowpass").set(900, 0.7);
  let p1 = 0;
  let p2 = 0;
  v.mix.render(
    t,
    length + 0.7,
    (x) => {
      p1 += (f * 2 ** (-7 / 1200)) / SR;
      p2 += (f * 2 ** (7 / 1200)) / SR;
      const env = x < 0.8 ? 0.0001 * (0.05 / 0.0001) ** (x / 0.8) : x < length - 0.4 ? 0.05 : 0.05 * (0.0001 / 0.05) ** Math.min(1, (x - (length - 0.4)) / 1.0);
      return lp.run(wave("saw", p1) + wave("saw", p2)) * env * v.gain;
    },
    0,
    0.6,
  );
}

function playBar(v: Voice, score: Score, bar: Bar, t0: number, beat: number): void {
  let t = t0;
  for (const [note, beats] of bar.melody) {
    if (note !== "-") lead(v, score, frequency(note), t, beats * beat);
    t += beats * beat;
  }
  const chord = bar.chord.map(frequency);
  const [rootF, ...upper] = chord;
  if (rootF === undefined) return;
  const bpb = score.beatsPerBar;
  switch (score.accompaniment) {
    case "waltz":
      bass(v, rootF, t0, beat * 0.9, 0.5);
      for (let b = 1; b < bpb; b++) for (const fr of upper) pluck(v, fr * 2, t0 + b * beat, beat * 0.6, 0.09);
      break;
    case "minuet":
      bass(v, rootF, t0, beat * 1.6, 0.45);
      bass(v, chord[2] ?? rootF, t0 + 2 * beat, beat * 0.8, 0.3);
      break;
    case "arp": {
      const tones = [rootF * 2, (chord[1] ?? rootF) * 2, (chord[2] ?? rootF) * 2, rootF * 4];
      [0, 1, 2, 3, 2, 1, 2, 1].forEach((idx, i) => pluck(v, tones[idx] as number, t0 + (i * beat) / 2, beat * 1.2, 0.07));
      bass(v, rootF, t0, beat * bpb, 0.3);
      break;
    }
    case "pad":
      for (const fr of chord) padChord(v, fr * 2, t0, beat * bpb);
      bass(v, rootF, t0, beat * bpb, 0.35);
      break;
    case "swing": {
      const third = (chord[1] ?? rootF) / 2;
      const fifth = (chord[2] ?? rootF) / 2;
      const walk = [rootF, third, fifth, third];
      for (let b = 0; b < bpb; b++) bass(v, walk[b % walk.length] as number, t0 + b * beat, beat * 0.85, 0.42);
      for (const b of [1, 3]) for (const fr of upper) pluck(v, fr * 2, t0 + b * beat, beat * 0.35, 0.07);
      break;
    }
  }
}

// ---------- sections along the timeline ----------

interface Section {
  theme: ThemeId;
  start: number;
  end: number;
}

const raw: Section[] = [];
for (const c of timeline.chapters) {
  c.def.music.forEach((m, i) => {
    // The chapter's first theme starts with its card.
    const start = i === 0 ? at(c.cardStart) : at(c.bodyStart) + m.at;
    const next = c.def.music[i + 1];
    const end = next ? at(c.bodyStart) + next.at : at(c.end);
    raw.push({ theme: m.theme, start, end });
  });
}
// Neighbouring sections with the same theme play on without restarting the tune.
const sections: Section[] = [];
for (const s of raw) {
  const prev = sections.at(-1);
  if (prev && prev.theme === s.theme && Math.abs(prev.end - s.start) < 0.05) prev.end = s.end;
  else sections.push({ ...s });
}

const XFADE = 1.2;
const out = new Mix(LENGTH);
for (const [i, s] of sections.entries()) {
  const score = SCORES[s.theme];
  const beat = 60 / score.bpm;
  const barLen = beat * score.beatsPerBar;
  const dur = s.end - s.start + XFADE;
  const local = new Mix(dur + 3);
  const v: Voice = { mix: local, gain: 0.8 * score.volume, lastLead: 0 };
  for (let b = 0, t = 0; t < dur; b++, t += barLen) playBar(v, score, score.bars[b % score.bars.length] as Bar, t, beat);
  // Copy into the full mix with a fade in (after the first) and a fade out into the next section.
  const fadeIn = i === 0 ? 0.8 : XFADE;
  const i0 = Math.round(s.start * SR);
  const n = Math.min(local.length, out.length - i0);
  for (let k = 0; k < n; k++) {
    const x = k / SR;
    const g = Math.min(1, x / fadeIn) * Math.max(0, Math.min(1, (dur - x) / XFADE));
    if (g <= 0) continue;
    for (const ch of [0, 1] as const) {
      const od = out.dry[ch];
      const ow = out.wet[ch];
      od[i0 + k] = (od[i0 + k] as number) + (local.dry[ch][k] as number) * g;
      ow[i0 + k] = (ow[i0 + k] as number) + (local.wet[ch][k] as number) * g;
    }
  }
  console.log(`section ${i + 1}: ${s.theme.padEnd(10)} ${s.start.toFixed(1)}–${s.end.toFixed(1)} s (${score.title})`);
}

// Soft wind under everything, and a whoosh into each chapter card with a low thump as the chapter opens.
wind(out, 0, LENGTH, 0.025, 31);
for (const c of timeline.chapters) {
  reverseWhoosh(out, at(c.cardStart) + 0.15, at(c.bodyStart), 0.12, 40 + c.index);
  boom(out, at(c.bodyStart), 0.12, 60 + c.index);
}

const data = wav(master(out, LENGTH - 1.5));
writeFileSync(join(root, "public", "demo-music.wav"), data);
console.log(`demo-music.wav: ${LENGTH.toFixed(1)} s, ${SR} Hz 16-bit stereo, ${sections.length} sections, starts at ${OFFSET.toFixed(2)} s of the video`);
