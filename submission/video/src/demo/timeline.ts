// The demo video's timeline (M28). Pure data: the composition, the music script and the subtitle script all
// read it, so picture, voice, music and subtitles cannot drift apart. Times are frames at FPS unless noted.

import type { ThemeId } from "../../../../apps/web/src/ui/scores.ts";
import { FPS, INTRO, OUTRO } from "../timeline.ts";

export interface Word {
  t0: number;
  t1: number;
  w: string;
}
export interface Captions {
  vo: { n: number; duration: number; words: Word[] }[];
}

export type ShotDef =
  | { kind: "video"; src: string; from: number; at: number; tag?: string }
  | { kind: "still"; src: string; at: number; tag?: string; focus?: { x: number; y: number; scale: number; at: number } };

export interface CalloutDef {
  /** Seconds into the chapter's voice-over. */
  at: number;
  icon: string;
  title: string;
  text?: string;
}

export interface ChapterDef {
  title: string;
  kicker: string;
  vo: number;
  /** `at` in seconds from the start of the chapter body (the voice starts at VO_LEAD). */
  shots: ShotDef[];
  callouts: CalloutDef[];
  /** Floor shown by the elevator panel, from `at` seconds into the body. */
  floors?: { at: number; floor: number }[];
  /** Background music theme(s) of the chapter: from `at` seconds into the body. */
  music: { at: number; theme: ThemeId }[];
  kiro?: boolean;
}

export const CARD = 45;
export const VO_LEAD = 0.3;
const TAIL = 0.7;
export const SITE = "https://ghostel.fldev.co.id";

export const CHAPTERS: ChapterDef[] = [
  {
    title: "A place to hang out",
    kicker: "The idea",
    vo: 1,
    shots: [{ kind: "video", src: "floor-1-grand-lobby.mp4", from: 0, at: 0 }],
    callouts: [
      { at: 0.1, icon: "📹", title: "Video calls", text: "great for meetings…" },
      { at: 1.9, icon: "🥱", title: "…terrible for hanging out", text: "nowhere to wander, nothing to discover" },
      { at: 8.9, icon: "🏨", title: "So we built a place" },
      { at: 11.4, icon: "🎃", title: "Ghostel", text: "a haunted hotel in your browser" },
    ],
    music: [{ at: 0, theme: "lobby" }],
  },
  {
    title: "Check in",
    kicker: "No account, no download",
    vo: 2,
    shots: [{ kind: "video", src: "frankenstein-haunted-mirror.mp4", from: 0, at: 0 }],
    callouts: [
      { at: 0.1, icon: "🔓", title: "No account", text: "a guest cookie, no sign-up" },
      { at: 1.1, icon: "⚡", title: "No download", text: "runs in the browser, on desktop and phone" },
      { at: 3.4, icon: "🧛", title: "Dress up", text: "monster heads, hats and costumes" },
      { at: 8.6, icon: "🧱", title: "Made in code", text: "three.js primitives, no 3D model files" },
    ],
    music: [{ at: 0, theme: "lobby" }],
  },
  {
    title: "Real people, live",
    kicker: "Presence and chat",
    vo: 3,
    shots: [{ kind: "video", src: "lobby-chat-four-guests.mp4", from: 4, at: 0 }],
    callouts: [
      { at: 0.1, icon: "👻", title: "Every guest is a real person", text: "live positions over WebSocket" },
      { at: 3.6, icon: "🛡️", title: "The server checks every step", text: "walls, obstacles and a speed limit" },
      { at: 7.9, icon: "💬", title: "Say hi", text: "speech bubbles and the lobby chat" },
    ],
    music: [{ at: 0, theme: "lobby" }],
  },
  {
    title: "Five floors",
    kicker: "Take the elevator",
    vo: 4,
    shots: [
      { kind: "video", src: "floor-2-hall-of-portraits.mp4", from: 0.5, at: 0 },
      { kind: "video", src: "floor-3-moonlit-greenhouse.mp4", from: 4, at: 4.9 },
      { kind: "video", src: "floor-4-ghouls-diner.mp4", from: 4, at: 6.35 },
      { kind: "video", src: "floor-5-rooftop-graveyard.mp4", from: 6, at: 9.0 },
    ],
    floors: [
      { at: 0, floor: 2 },
      { at: 4.9, floor: 3 },
      { at: 6.35, floor: 4 },
      { at: 9.0, floor: 5 },
    ],
    callouts: [{ at: 11.4, icon: "🎼", title: "Original music on every floor", text: "composed for Ghostel, played live with Web Audio" }],
    music: [
      { at: 0, theme: "gallery" },
      { at: 4.9, theme: "greenhouse" },
      { at: 6.35, theme: "diner" },
      { at: 9.0, theme: "rooftop" },
    ],
  },
  {
    title: "Meet at a table",
    kicker: "Voice, camera, presentations",
    vo: 5,
    shots: [
      { kind: "video", src: "pov-meeting.mp4", from: 0, at: 0, tag: "Live site · two real guests" },
      { kind: "video", src: "pov-screen-share.mp4", from: 0, at: 12.3, tag: "Live site · screen share with sound" },
      { kind: "still", src: "desktop-present-slides.png", at: 18.5, tag: "Test screenshot · PDF slides" },
    ],
    callouts: [
      { at: 2.3, icon: "🪑", title: "Sit down = join the call", text: "peer-to-peer WebRTC" },
      { at: 7.7, icon: "🔒", title: "Only the people at that table", text: "signals are relayed to call members only" },
      { at: 9.4, icon: "🎙️", title: "Mic and camera start off", text: "they turn on only when you click" },
      { at: 12.9, icon: "✋", title: "The room owner approves", text: "who may present" },
      { at: 14.9, icon: "🖥️", title: "Share a screen", text: "on desktop browsers" },
      { at: 16.2, icon: "🔊", title: "…with its sound", text: "every viewer sets their own volume" },
      { at: 18.2, icon: "📄", title: "PDF slides", text: "the presenter turns pages for everyone" },
    ],
    music: [{ at: 0, theme: "room" }],
  },
  {
    title: "Play together",
    kicker: "One small game kit",
    vo: 6,
    shots: [
      { kind: "video", src: "skeleton-crew-game-kit.mp4", from: 5, at: 0 },
      { kind: "video", src: "skeleton-crew-game-kit.mp4", from: 35, at: 6.9 },
    ],
    callouts: [
      { at: 1.6, icon: "🎃", title: "Pumpkin Trivia", text: "everyone answers at once" },
      { at: 2.8, icon: "🃏", title: "Monster Pairs", text: "a turn-based memory game" },
      { at: 4.5, icon: "🤖", title: "Jack O'Bot", text: "plays when you are alone" },
      { at: 6.8, icon: "⚙️", title: "One game kit", text: "the server owns turns, timers and scores" },
    ],
    music: [{ at: 0, theme: "diner" }],
  },
  {
    title: "Keep exploring",
    kicker: "Hidden extras",
    vo: 7,
    shots: [
      { kind: "video", src: "resurrection-night-desk.mp4", from: 12, at: 0 },
      { kind: "video", src: "frankenstein-haunted-mirror.mp4", from: 24, at: 5.3 },
    ],
    callouts: [
      { at: 1.7, icon: "📟", title: "The Night Desk", text: "a 1987 terminal with an original text adventure" },
      { at: 5.2, icon: "🪞", title: "The Haunted Mirror", text: "your webcam as a ghost, never sent anywhere" },
    ],
    music: [{ at: 0, theme: "gallery" }],
  },
  {
    title: "Built with Kiro",
    kicker: "Specs, steering and hooks",
    vo: 8,
    shots: [],
    callouts: [],
    music: [{ at: 0, theme: "greenhouse" }],
    kiro: true,
  },
];

export interface Cue {
  start: number;
  end: number;
  words: { start: number; end: number; w: string }[];
}

export interface ChapterTiming {
  def: ChapterDef;
  index: number;
  cardStart: number;
  bodyStart: number;
  voStart: number;
  voFrames: number;
  end: number;
}

export interface Timeline {
  chapters: ChapterTiming[];
  outroStart: number;
  /** The outro's spoken tagline (voice-over 9). */
  outroVo: { start: number; frames: number };
  total: number;
  cues: Cue[];
  /** Frames where a voice is speaking, for ducking the music. */
  voiceWindows: [number, number][];
}

export const f = (seconds: number) => Math.round(seconds * FPS);

/** Groups words into subtitle cues: at most 7 words, broken at sentence punctuation, commas after 3 words, or a pause. */
function cuesOf(words: { start: number; end: number; w: string }[]): Cue[] {
  const cues: Cue[] = [];
  let cur: Cue["words"] = [];
  const flush = () => {
    if (cur.length === 0) return;
    cues.push({ start: (cur[0] as Cue["words"][number]).start, end: (cur.at(-1) as Cue["words"][number]).end, words: cur });
    cur = [];
  };
  words.forEach((w, i) => {
    const prev = cur.at(-1);
    if (prev && w.start - prev.end > f(0.6)) flush();
    cur.push(w);
    const next = words[i + 1];
    if (cur.length >= 7 || /[.!?]$/.test(w.w) || (/[,;:]$/.test(w.w) && cur.length >= 3) || !next) flush();
  });
  // Keep each cue up a little after its last word, but never over the next one.
  return cues.map((c, i) => ({ ...c, end: Math.min(c.end + f(0.35), cues[i + 1]?.start ?? Infinity) }));
}

export function buildTimeline(captions: Captions): Timeline {
  const voOf = (n: number) => {
    const v = captions.vo.find((x) => x.n === n);
    if (!v) throw new Error(`voice-over ${n} missing in captions.json`);
    return v;
  };
  let cursor: number = INTRO.frames;
  const chapters: ChapterTiming[] = CHAPTERS.map((def, index) => {
    const vo = voOf(def.vo);
    const cardStart = cursor;
    const bodyStart = cardStart + CARD;
    const voStart = bodyStart + f(VO_LEAD);
    const end = bodyStart + f(VO_LEAD + vo.duration + TAIL);
    cursor = end;
    return { def, index, cardStart, bodyStart, voStart, voFrames: f(vo.duration), end };
  });
  const outroStart = cursor;
  const last = voOf(9);
  // "Check in. Hang out. Play till dawn." lands on the outro's tagline (OUTRO.creditsIn + 14).
  const outroVo = { start: outroStart + OUTRO.creditsIn + 12, frames: f(last.duration) };
  const total = outroStart + OUTRO.frames;

  const absWords = (n: number, start: number) => voOf(n).words.map((w) => ({ start: start + f(w.t0), end: start + f(w.t1), w: w.w }));
  const cues = [...chapters.flatMap((c) => cuesOf(absWords(c.def.vo, c.voStart))), ...cuesOf(absWords(9, outroVo.start))];
  const voiceWindows: [number, number][] = [...chapters.map((c): [number, number] => [c.voStart, c.voStart + c.voFrames]), [outroVo.start, outroVo.start + outroVo.frames]];
  return { chapters, outroStart, outroVo, total, cues, voiceWindows };
}
