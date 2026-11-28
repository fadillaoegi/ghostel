// Prepares the inputs of the Demo composition (M28):
// - public/footage/: APFS clones of the screen recordings in ../footage, plus pov-meeting.mp4 (the owner's live
//   meeting, trimmed and cropped)
// - public/vo/vo1..9.wav: the owner's voice-over (../../VO/*.mp3), loudness-normalized to −16 LUFS with ffmpeg
// - public/stills/*.png: screenshots from docs/evidence/screenshots (Playwright runs of the app)
// - with --captions: src/demo/captions.json from whisper.cpp word timings (whisper-cli and a ggml model needed),
//   with the product names spelled right. The JSON is committed, so a normal render does not need whisper.
//
//   pnpm --filter @ghostel/video prepare:demo [--captions]

import { execFileSync } from "node:child_process";
import { cpSync, existsSync, lstatSync, mkdirSync, readFileSync, unlinkSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, "..");
const submission = join(root, "..");
const pub = join(root, "public");
const VO_COUNT = 9;

mkdirSync(join(pub, "vo"), { recursive: true });
mkdirSync(join(pub, "stills"), { recursive: true });

const fdir = join(pub, "footage");
if (existsSync(fdir) && lstatSync(fdir).isSymbolicLink()) unlinkSync(fdir);
mkdirSync(fdir, { recursive: true });
const CLIPS = [
  "floor-1-grand-lobby.mp4",
  "floor-2-hall-of-portraits.mp4",
  "floor-3-moonlit-greenhouse.mp4",
  "floor-4-ghouls-diner.mp4",
  "floor-5-rooftop-graveyard.mp4",
  "frankenstein-haunted-mirror.mp4",
  "lobby-chat-four-guests.mp4",
  "resurrection-night-desk.mp4",
  "skeleton-crew-game-kit.mp4",
  "POV_present_from_friends.mp4",
];
// `cp -c`: an APFS clone, so the copies take no extra disk space.
for (const c of CLIPS) execFileSync("cp", ["-c", "-f", join(submission, "footage", c), join(fdir, c)]);
// The owner's live meeting (two real guests): 0:03–0:19 only (before the YouTube share), cropped to the app
// (no menu bar, tabs, bookmarks or Dock), 30 fps, no sound.
execFileSync("ffmpeg", [
  "-hide_banner", "-loglevel", "error", "-y", "-ss", "3", "-t", "16", "-i", join(submission, "footage", "POV_present.mp4"),
  "-vf", "crop=1728:784:0:186,scale=1920:-2,fps=30", "-an", "-c:v", "libx264", "-crf", "16", "-preset", "slow", "-pix_fmt", "yuv420p", join(fdir, "pov-meeting.mp4"),
]);
// Screen share clip: the owner's recording from the friend's view, showing the shared screen clearly. It has
// YouTube sidebar and bookmarks visible, but that's better than a broken green screenshot.
execFileSync("cp", ["-c", "-f", join(fdir, "POV_present_from_friends.mp4"), join(fdir, "pov-screen-share.mp4")]);
console.log(`footage: ${CLIPS.length} clips cloned + pov-meeting.mp4 + pov-screen-share.mp4 → public/footage/`);

for (let i = 1; i <= VO_COUNT; i++) {
  const src = join(submission, "VO", `voice-over-ghostel-${i}.mp3`);
  const out = join(pub, "vo", `vo${i}.wav`);
  execFileSync("ffmpeg", ["-hide_banner", "-loglevel", "error", "-y", "-i", src, "-af", "loudnorm=I=-16:TP=-1.5:LRA=11", "-ar", "48000", "-ac", "2", out]);
}
console.log(`voice-over: ${VO_COUNT} files normalized to −16 LUFS → public/vo/`);

const STILLS = ["desktop-present-screen.png", "desktop-present-slides.png", "desktop-meeting-zoom-chat.png"];
for (const s of STILLS) cpSync(join(submission, "..", "docs", "evidence", "screenshots", s), join(pub, "stills", s));
console.log(`stills: ${STILLS.join(", ")}`);

if (process.argv.includes("--captions")) {
  const model = process.env["WHISPER_MODEL"] ?? join(process.env["HOME"] ?? "", ".cache", "whisper-models", "ggml-base.en.bin");
  const FIX: [RegExp, string][] = [
    [/^Ghostall/i, "Ghostel"],
    [/^Board$/, "Bored"],
    [/^jack-o-bot$/i, "Jack O'Bot"],
    [/^pumpkin$/, "Pumpkin"],
    [/^trivia$/, "Trivia"],
    [/^monster$/, "Monster"],
    [/^pairs$/, "Pairs"],
  ];
  const vo = [];
  for (let i = 1; i <= VO_COUNT; i++) {
    const wav16 = join(pub, "vo", `vo${i}-16k.wav`);
    const src = join(submission, "VO", `voice-over-ghostel-${i}.mp3`);
    execFileSync("ffmpeg", ["-hide_banner", "-loglevel", "error", "-y", "-i", src, "-ar", "16000", "-ac", "1", wav16]);
    const base = join(pub, "vo", `vo${i}-words`);
    execFileSync("whisper-cli", ["-m", model, "-f", wav16, "-ml", "1", "-sow", "-oj", "-of", base, "-np"], { stdio: "ignore" });
    const json = JSON.parse(readFileSync(`${base}.json`, "utf8")) as { transcription: { offsets: { from: number; to: number }; text: string }[] };
    const words = json.transcription
      .map((t) => ({ t0: t.offsets.from / 1000, t1: t.offsets.to / 1000, w: t.text.trim() }))
      .filter((t) => t.w !== "")
      .map((t) => {
        const core = t.w.replace(/[.,!?]+$/, "");
        const tail = t.w.slice(core.length);
        const fix = FIX.find(([re]) => re.test(core));
        return { ...t, w: (fix ? core.replace(fix[0], fix[1]) : core) + tail };
      });
    const duration = Number(execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", src]).toString().trim());
    vo.push({ n: i, duration, words });
  }
  writeFileSync(join(root, "src", "demo", "captions.json"), `${JSON.stringify({ source: "whisper.cpp ggml-base.en, words corrected for product names", vo }, null, 1)}\n`);
  console.log("captions: src/demo/captions.json written");
}
