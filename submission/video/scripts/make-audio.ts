// Synthesizes the intro and outro soundtracks offline and writes them as WAV files into `public/`.
// Everything is made here from oscillators and seeded noise: no samples, no recordings (see synth.ts).
// The melody is Ghostel's own lobby theme ("Waltz of the Lost Keys", apps/web/src/ui/scores.ts), played with the
// same music-box and celesta recipes as the app's music player (apps/web/src/ui/music.ts).
// Event times come from src/timeline.ts, so every hit lands on the frame it belongs to.

import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { SCORES, frequency, type Bar } from "../../../apps/web/src/ui/scores.ts";
import { seeded } from "../src/three/random.ts";
import { FPS, INTRO, OUTRO, signFlicker } from "../src/timeline.ts";
import { Biquad, Mix, SR, boom, celesta, crackle, drone, flutter, master, musicBox, pad, reverseWhoosh, riser, tone, wav, wave, wind } from "./synth.ts";

const sec = (frame: number) => frame / FPS;

/** One bar of the lobby waltz: melody on the lead, bass on beat 1, chord plucks on beats 2 and 3 (as in music.ts). */
function waltzBar(mix: Mix, bar: Bar, t0: number, beat: number, gain: number, lead: "musicbox" | "celesta", stopAt = Infinity, detune: (t: number) => number = () => 1): void {
  let t = t0;
  for (const [note, beats] of bar.melody) {
    if (note !== "-" && t < stopAt) (lead === "musicbox" ? musicBox : celesta)(mix, t, frequency(note) * detune(t), gain, 0.1);
    t += beats * beat;
  }
  const [root, ...upper] = bar.chord.map(frequency);
  if (root === undefined) return;
  if (t0 < stopAt) tone(mix, t0, root * detune(t0), "triangle", 0.5 * gain * 0.6, 0.01, beat * 0.9, -0.15, 0.25);
  for (let b = 1; b < 3; b++) {
    const tb = t0 + b * beat;
    if (tb >= stopAt) continue;
    for (const f of upper) tone(mix, tb, f * 2 * detune(tb), "sine", 0.09 * gain, 0.004, beat * 0.6, -0.25, 0.35);
  }
}

const LOBBY = SCORES.lobby.bars;
const lobbyBar = (n: number) => LOBBY[n - 1] as Bar;

/** Neon hum: 100 Hz buzz whose level follows the sign's brightness frame by frame, with a zap on each change. */
function neon(mix: Mix, scene: "intro" | "outro", start: number, end: number, gain: number, seed: number): void {
  const rng = seeded(seed);
  let phase = 0;
  let level = 0;
  const lp = new Biquad("lowpass").set(2400, 0.7);
  mix.render(
    start,
    end - start,
    (t) => {
      const frame = Math.floor((start + t) * FPS);
      const target = signFlicker(scene, frame);
      const prev = signFlicker(scene, frame - 1);
      level += (target - level) * 0.004;
      phase += 100 / SR;
      const buzz = wave("square", phase) * 0.35 + wave("saw", phase * 2) * 0.25 + wave("sine", phase) * 0.5;
      const intoFrame = (start + t) * FPS - frame;
      const zap = target !== prev && intoFrame < 0.25 ? (rng() * 2 - 1) * 0.6 : 0;
      return lp.run(buzz * level * gain + zap * gain);
    },
    0.2,
    0.15,
  );
}

// ---------- the two cues ----------

function intro(): Mix {
  const total = sec(INTRO.frames);
  const mix = new Mix(total);
  const burst = sec(INTRO.burst);
  const ignite = sec(INTRO.ignite);
  wind(mix, 0, total, 0.09, 1);
  drone(mix, 0, burst, (t) => 0.05 + 0.1 * (t / burst) ** 2);
  drone(mix, ignite, total - ignite, (t) => 0.06 * Math.min(1, t / 0.8));
  // Lobby waltz bars 1–2, a little faster than in the hotel (120 instead of 104 bpm); cut by the burst.
  const beat = 60 / 120;
  waltzBar(mix, lobbyBar(1), 0.2, beat, 0.55, "musicbox", burst);
  waltzBar(mix, lobbyBar(2), 0.2 + 3 * beat, beat, 0.55, "musicbox", burst);
  riser(mix, sec(INTRO.chargeStart), burst - sec(INTRO.chargeStart), 0.4, 2);
  boom(mix, burst, 0.95, 3);
  crackle(mix, burst, 1.3, 180, 0.6, 4);
  reverseWhoosh(mix, sec(INTRO.burstEnd), ignite, 0.3, 5);
  // The sign lights up: shimmer up the D minor chord and a pad underneath.
  ["D5", "F5", "A5", "D6", "F6"].forEach((n, i) => celesta(mix, ignite + i * 0.045, frequency(n), 0.4, -0.6 + i * 0.3));
  pad(mix, ignite, ["D3", "F3", "A3"], 0.07, 0.25, 2.6);
  neon(mix, "intro", ignite, total, 0.035, 6);
  // Bars 15–16 (A → Dm) close the phrase under the tagline.
  const beat2 = 60 / 140;
  const t15 = sec(INTRO.taglineIn) - 0.05;
  waltzBar(mix, lobbyBar(15), t15, beat2, 0.6, "celesta");
  waltzBar(mix, lobbyBar(16), t15 + 3 * beat2, beat2, 0.6, "celesta");
  return mix;
}

function outro(): Mix {
  const total = sec(OUTRO.frames);
  const mix = new Mix(total);
  const burst = sec(OUTRO.burst);
  const flicker = sec(OUTRO.flickerStart);
  wind(mix, 0, total, 0.07, 11);
  drone(mix, 0, burst, (t) => 0.05 * Math.min(1, t / 0.5));
  neon(mix, "outro", 0, burst + 0.05, 0.04, 12);
  // Bars 9–10 of the lobby waltz; once the sign starts failing, the music box sags in pitch like a dying motor.
  const beat = 60 / 120;
  const sag = (t: number) => 1 - 0.05 * Math.max(0, (t - flicker) / (burst - flicker));
  waltzBar(mix, lobbyBar(9), 0.3, beat, 0.55, "musicbox", burst, sag);
  waltzBar(mix, lobbyBar(10), 0.3 + 3 * beat, beat, 0.55, "musicbox", burst, sag);
  riser(mix, flicker + 0.3, burst - flicker - 0.3, 0.3, 13);
  boom(mix, burst, 0.7, 14);
  crackle(mix, burst, sec(OUTRO.embersEnd) - burst, 200, 0.45, 15);
  const flutterRng = seeded(16);
  for (let b = 0; b < 5; b++) {
    const side = b % 2 === 0 ? -1 : 1;
    flutter(mix, burst + 0.05 + b * 0.08, 1.2 + flutterRng() * 0.6, 0.12, side * 0.2, side * 0.95, 17 + b);
  }
  // Bars 15–16 under the credits, then a long D minor chord.
  const beat2 = 60 / 132;
  const t15 = sec(OUTRO.creditsIn) + 0.15;
  waltzBar(mix, lobbyBar(15), t15, beat2, 0.6, "celesta");
  waltzBar(mix, lobbyBar(16), t15 + 3 * beat2, beat2, 0.6, "celesta");
  pad(mix, t15 + 3 * beat2, ["D3", "A3", "D4", "F4"], 0.06, 0.4, 2.6);
  return mix;
}

const here = dirname(fileURLToPath(import.meta.url));
const publicDir = join(here, "..", "public");
mkdirSync(publicDir, { recursive: true });
for (const [name, make, fadeFrom] of [
  ["intro.wav", intro, sec(INTRO.fadeOut)],
  ["outro.wav", outro, sec(OUTRO.fadeOut)],
] as const) {
  const started = performance.now();
  const data = wav(master(make(), fadeFrom));
  writeFileSync(join(publicDir, name), data);
  console.log(`${name}: ${(data.length / 1024).toFixed(0)} KiB, ${((data.length - 44) / 4 / SR).toFixed(2)} s, ${SR} Hz 16-bit stereo, ${((performance.now() - started) / 1000).toFixed(1)} s to make`);
}
