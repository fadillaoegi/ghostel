import type { CSSProperties, ReactNode } from "react";
import { AbsoluteFill, Img, OffthreadVideo, Sequence, staticFile, useCurrentFrame } from "remotion";
import { clamp01, easeInOutCubic, easeOutCubic, progress, seeded } from "../three/random";
import { FPS } from "../timeline";
import type { CalloutDef, ChapterTiming, Cue, ShotDef, Timeline } from "./timeline";
import { CARD, f, VO_LEAD } from "./timeline";

// Layout of a chapter body (1920×1080): the floating screen on the left, the label column on the right,
// the subtitles underneath.
export const SCREEN = { left: 64, top: 112, width: 1440, height: 810 } as const;
const COLUMN = { left: 1548, top: 132, width: 330 } as const;

const STARS = (() => {
  const rng = seeded(7);
  return Array.from({ length: 90 }, () => ({ x: rng() * 1920, y: rng() * 1080, r: 0.6 + rng() * 1.6, a: 0.25 + rng() * 0.6, tw: rng() * 6 }));
})();

/** Night sky behind the floating screen: gradient, twinkling stars and a slow glow. */
export function Backdrop() {
  const frame = useCurrentFrame();
  const glowX = 50 + Math.sin(frame / 90) * 12;
  return (
    <AbsoluteFill
      style={{
        background: `radial-gradient(ellipse at ${glowX}% 35%, rgba(139,92,246,0.22) 0%, rgba(11,6,20,0) 55%), radial-gradient(ellipse at 80% 90%, rgba(255,122,26,0.12) 0%, rgba(11,6,20,0) 50%), #0b0614`,
      }}
    >
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
        {STARS.map((s, i) => (
          <circle key={i} cx={s.x} cy={s.y} r={s.r} fill="#fff3d6" opacity={s.a * (0.6 + 0.4 * Math.sin(frame / 20 + s.tw))} />
        ))}
      </svg>
    </AbsoluteFill>
  );
}

function Shot({ shot, frames }: { shot: ShotDef; frames: number }) {
  const frame = useCurrentFrame();
  const fadeIn = clamp01(frame / 6);
  if (shot.kind === "video") {
    const isPov = shot.src.startsWith("pov");
    return (
      <AbsoluteFill style={{ opacity: fadeIn, background: "#0b0614" }}>
        <OffthreadVideo src={staticFile(`footage/${shot.src}`)} trimBefore={f(shot.from)} muted style={{ width: "100%", height: "100%", objectFit: isPov ? "contain" : "cover" }} />
      </AbsoluteFill>
    );
  }
  // Stills: a slow push-in, then (optionally) a move to the part the voice talks about.
  const focus = shot.focus;
  const drift = 1 + 0.04 * (frame / Math.max(1, frames));
  const toFocus = focus ? easeInOutCubic(progress(frame, f(focus.at), f(focus.at) + 22)) : 0;
  const scale = drift * (1 + (focus ? (focus.scale - 1) * toFocus : 0));
  const origin = focus ? `${focus.x * 100}% ${focus.y * 100}%` : "50% 50%";
  return (
    <AbsoluteFill style={{ opacity: fadeIn, background: "#1a1a1a", overflow: "hidden" }}>
      <Img src={staticFile(`stills/${shot.src}`)} style={{ width: "100%", height: "100%", objectFit: "contain", transform: `scale(${scale})`, transformOrigin: origin }} />
    </AbsoluteFill>
  );
}

/** The floating screen: swings in in 3D perspective, drifts slowly, and cuts between the chapter's shots. */
export function Screen({ chapter, children }: { chapter: ChapterTiming; children?: ReactNode }) {
  const frame = useCurrentFrame();
  const bodyFrames = chapter.end - chapter.bodyStart;
  const enter = easeOutCubic(progress(frame, 0, 16));
  const leave = easeInOutCubic(progress(frame, bodyFrames - 10, bodyFrames));
  const side = chapter.index % 2 === 0 ? 1 : -1;
  const rotY = side * (28 * (1 - enter) - 4 + 3 * Math.sin(frame / 70)) - leave * side * 18;
  const rotX = 3 * (1 - enter) + 1.2 * Math.sin(frame / 95);
  const shots = chapter.def.shots;
  // Which shot is current, for its tag.
  const now = frame / FPS;
  const current = [...shots].reverse().find((s) => now >= s.at);
  return (
    <div style={{ position: "absolute", left: SCREEN.left, top: SCREEN.top, width: SCREEN.width, height: SCREEN.height, perspective: 2200 }}>
      <div
        style={{
          width: "100%",
          height: "100%",
          transform: `rotateY(${rotY}deg) rotateX(${rotX}deg) translateZ(${(1 - enter) * -260 - leave * 160}px) scale(${0.96 + 0.04 * enter})`,
          opacity: enter * (1 - leave * 0.9),
          borderRadius: 18,
          overflow: "hidden",
          boxShadow: "0 30px 90px rgba(0,0,0,0.75), 0 0 0 2px rgba(255,154,46,0.55), 0 0 60px rgba(255,122,26,0.25)",
          background: "#0b0614",
          position: "relative",
        }}
      >
        {shots.map((s, i) => {
          const from = f(s.at);
          const next = shots[i + 1];
          const until = next ? f(next.at) : bodyFrames;
          return (
            <Sequence key={i} from={from} durationInFrames={Math.max(1, until - from)} layout="none">
              <Shot shot={s} frames={until - from} />
            </Sequence>
          );
        })}
        {children}
        {current?.tag && (
          <div
            style={{
              position: "absolute",
              left: 18,
              bottom: 16,
              padding: "6px 14px",
              borderRadius: 999,
              background: "rgba(11,6,20,0.82)",
              border: "1px solid rgba(196,181,253,0.4)",
              color: "#d9cdf5",
              fontFamily: "Nunito",
              fontWeight: 700,
              fontSize: 20,
            }}
          >
            {current.tag}
          </div>
        )}
      </div>
    </div>
  );
}

const card: CSSProperties = {
  borderRadius: 16,
  background: "rgba(24,14,38,0.92)",
  border: "1px solid rgba(196,181,253,0.28)",
  padding: "16px 18px",
  boxShadow: "0 12px 30px rgba(0,0,0,0.5)",
};

/** Labels that appear when the voice says the matching words. The newest is lit; at most `max` are shown. */
export function Callouts({ items, top = COLUMN.top, max = 4 }: { items: CalloutDef[]; top?: number; max?: number }) {
  const frame = useCurrentFrame();
  const vo = f(VO_LEAD);
  const shown = items.filter((c) => frame >= vo + f(c.at)).slice(-max);
  return (
    <div style={{ position: "absolute", left: COLUMN.left, top, width: COLUMN.width, display: "flex", flexDirection: "column", gap: 14, perspective: 1200 }}>
      {shown.map((c, i) => {
        const t = easeOutCubic(progress(frame, vo + f(c.at), vo + f(c.at) + 12));
        const newest = i === shown.length - 1;
        return (
          <div
            key={c.title}
            style={{
              ...card,
              opacity: t * (newest ? 1 : 0.62),
              transform: `translateX(${(1 - t) * 80}px) rotateY(${(1 - t) * -35}deg)`,
              border: newest ? "2px solid rgba(255,154,46,0.85)" : card.border,
              boxShadow: newest ? "0 0 30px rgba(255,122,26,0.35), 0 12px 30px rgba(0,0,0,0.5)" : card.boxShadow,
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              <span style={{ fontSize: 36 }}>{c.icon}</span>
              <span style={{ fontFamily: "Nunito", fontWeight: 800, fontSize: 25, color: "#fff3d6", lineHeight: 1.15 }}>{c.title}</span>
            </div>
            {c.text && <div style={{ fontFamily: "Nunito", fontWeight: 600, fontSize: 19, color: "#c9bde6", marginTop: 6, lineHeight: 1.3 }}>{c.text}</div>}
          </div>
        );
      })}
    </div>
  );
}

const FLOORS = [
  { n: 5, name: "Rooftop Graveyard" },
  { n: 4, name: "Ghoul's Diner" },
  { n: 3, name: "Moonlit Greenhouse" },
  { n: 2, name: "Hall of Portraits" },
  { n: 1, name: "Grand Lobby" },
];

/** The elevator panel of chapter 4: the floor being shown lights up. */
export function FloorPanel({ chapter }: { chapter: ChapterTiming }) {
  const frame = useCurrentFrame();
  const now = frame / FPS;
  const active = [...(chapter.def.floors ?? [])].reverse().find((x) => now >= x.at)?.floor ?? 1;
  const enter = easeOutCubic(progress(frame, 4, 18));
  return (
    <div style={{ position: "absolute", left: COLUMN.left, top: COLUMN.top, width: COLUMN.width, ...card, opacity: enter, transform: `translateX(${(1 - enter) * 60}px)` }}>
      <div style={{ fontFamily: "Nunito", fontWeight: 800, fontSize: 18, letterSpacing: 4, color: "#c4b5fd", marginBottom: 10 }}>🛗 ELEVATOR</div>
      {FLOORS.map((fl) => {
        const on = fl.n === active;
        return (
          <div
            key={fl.n}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 12,
              padding: "9px 10px",
              borderRadius: 10,
              marginBottom: 6,
              background: on ? "rgba(255,122,26,0.22)" : "transparent",
              border: on ? "1px solid rgba(255,154,46,0.9)" : "1px solid transparent",
            }}
          >
            <span
              style={{
                width: 36,
                height: 36,
                borderRadius: 999,
                display: "grid",
                placeItems: "center",
                fontFamily: "Nunito",
                fontWeight: 800,
                fontSize: 20,
                color: on ? "#2a1200" : "#c4b5fd",
                background: on ? "#ffb347" : "rgba(196,181,253,0.14)",
                boxShadow: on ? "0 0 18px #ff9a2e" : "none",
              }}
            >
              {fl.n}
            </span>
            <span style={{ fontFamily: "Nunito", fontWeight: on ? 800 : 600, fontSize: 21, color: on ? "#fff3d6" : "#a99cc8" }}>{fl.name}</span>
          </div>
        );
      })}
    </div>
  );
}

/** Burned-in subtitles, with the word being spoken highlighted. */
export function Subtitles({ cues }: { cues: Cue[] }) {
  const frame = useCurrentFrame();
  const cue = cues.find((c) => frame >= c.start && frame < c.end);
  if (!cue) return null;
  const t = easeOutCubic(progress(frame, cue.start, cue.start + 5));
  return (
    <div style={{ position: "absolute", left: 0, right: 0, bottom: 34, display: "flex", justifyContent: "center", pointerEvents: "none" }}>
      <div
        style={{
          maxWidth: 1500,
          padding: "10px 26px",
          borderRadius: 14,
          background: "rgba(8,4,14,0.8)",
          fontFamily: "Nunito",
          fontWeight: 800,
          fontSize: 42,
          lineHeight: 1.25,
          textAlign: "center",
          opacity: t,
          transform: `translateY(${(1 - t) * 10}px)`,
        }}
      >
        {cue.words.map((w, i) => {
          const done = frame >= w.end;
          const now = frame >= w.start && frame < w.end;
          return (
            <span key={i} style={{ color: now ? "#ffb347" : done ? "#fff3d6" : "rgba(255,243,214,0.55)", textShadow: now ? "0 0 14px rgba(255,154,46,0.6)" : "none" }}>
              {w.w}
              {i < cue.words.length - 1 ? " " : ""}
            </span>
          );
        })}
      </div>
    </div>
  );
}

/** Top bar: the logo, the current chapter and a segment per chapter that fills up. */
export function ProgressBar({ timeline }: { timeline: Timeline }) {
  const frame = useCurrentFrame();
  const chapters = timeline.chapters;
  const current = chapters.find((c) => frame >= c.cardStart && frame < c.end);
  if (!current) return null;
  const inCard = frame < current.cardStart + CARD;
  const o = inCard ? progress(frame, current.cardStart + CARD - 8, current.cardStart + CARD) : 1;
  return (
    <div style={{ position: "absolute", left: 64, right: 42, top: 30, display: "flex", alignItems: "center", gap: 22, opacity: o }}>
      <span style={{ fontFamily: "Creepster", fontSize: 44, color: "#ffcf7a", textShadow: "0 0 18px #ff7a1a" }}>Ghostel</span>
      <span style={{ fontFamily: "Nunito", fontWeight: 800, fontSize: 24, color: "#fff3d6", minWidth: 330 }}>
        {current.index + 1} · {current.def.title}
      </span>
      <div style={{ flex: 1, display: "flex", gap: 8 }}>
        {chapters.map((c) => {
          const p = clamp01((frame - c.cardStart) / (c.end - c.cardStart));
          return (
            <div key={c.index} style={{ flex: 1, height: 8, borderRadius: 4, background: "rgba(196,181,253,0.18)", overflow: "hidden" }}>
              <div style={{ width: `${p * 100}%`, height: "100%", background: c === current ? "#ff9a2e" : "rgba(255,179,71,0.75)" }} />
            </div>
          );
        })}
      </div>
    </div>
  );
}
