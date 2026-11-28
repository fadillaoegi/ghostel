// Writes the demo video's subtitles as SRT (for the YouTube upload), from the same cues the video burns in (M28).
//   pnpm --filter @ghostel/video srt:demo   → ../ghostel-demo.en.srt

import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildTimeline, type Captions } from "../src/demo/timeline.ts";
import { FPS } from "../src/timeline.ts";

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, "..");
const timeline = buildTimeline(JSON.parse(readFileSync(join(root, "src", "demo", "captions.json"), "utf8")) as Captions);

const stamp = (frame: number) => {
  const ms = Math.round((frame / FPS) * 1000);
  const p = (n: number, w = 2) => String(n).padStart(w, "0");
  return `${p(Math.floor(ms / 3_600_000))}:${p(Math.floor(ms / 60_000) % 60)}:${p(Math.floor(ms / 1000) % 60)},${p(ms % 1000, 3)}`;
};
const srt = timeline.cues.map((c, i) => `${i + 1}\n${stamp(c.start)} --> ${stamp(c.end)}\n${c.words.map((w) => w.w).join(" ")}\n`).join("\n");
const out = join(root, "..", "ghostel-demo.en.srt");
writeFileSync(out, srt);
console.log(`${timeline.cues.length} cues → ${out}`);
