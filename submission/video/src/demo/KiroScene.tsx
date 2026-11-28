import { ThreeCanvas } from "@remotion/three";
import type { CSSProperties } from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { CameraRig } from "../three/CameraRig";
import { Pedestal, Pumpkin } from "../three/Pumpkin";
import { easeOutCubic, progress } from "../three/random";
import { PALETTE } from "../three/textures";
import { Lights, World } from "../three/World";
import { HEIGHT, WIDTH } from "../timeline";
import { f, VO_LEAD } from "./timeline";

// The real contents of the repo's .kiro/ folder (2026-11-28), the guard hook's real log line
// (docs/evidence/kiro-hooks.log) and the real test counts (docs/evidence/checks-m27.txt, e2e/*.spec.ts).
const SPECS = [
  "m1-check-in-and-lobby",
  "m3-lobby-chat",
  "m4-rooms",
  "m5-voice",
  "m6-pumpkin-trivia",
  "m7-atmosphere",
  "m8-floors-and-music",
  "m9-monsters-city-doors",
  "m10-canteen-and-rooftop",
  "m11-mobile-gamepad",
  "m12-seats-and-meetings",
  "m13-camera",
  "m14-presentation",
  "m15-kiro-workflow",
  "m16-mirror-and-night-desk",
  "m17-game-kit-monster-pairs",
  "m18-brighter-lighting",
  "m19-smoother",
  "m20-room-meetings-at-the-table",
  "m21-video-intro-outro",
  "m22-turn-relay",
  "m23-chat-paging-daily-reset",
  "m24-webgl-context-recovery",
  "m25-screen-share-audio",
  "m26-iphone-voice-autoplay",
  "m27-zoom-meeting",
];
const STEERING = ["product.md", "security.md", "architecture.md", "visual-style.md", "language-and-workflow.md", "attribution.md", "submission.md"];
const HOOKS = ["guard-git-and-old-project.json", "session-status.json", "shared-tests-on-save.json"];
const LOG = "2026-11-19T03:14:20Z  guard  PreToolUse  BLOCKED execute_bash: git is handled by the project owner.";
const UNIT_AND_INTEGRATION = 254; // 138 shared + 12 web + 104 server integration
const BROWSER = 33; // Playwright tests in e2e/*.spec.ts

const panel: CSSProperties = {
  position: "absolute",
  borderRadius: 18,
  background: "rgba(16,9,26,0.9)",
  border: "1px solid rgba(196,181,253,0.3)",
  boxShadow: "0 24px 70px rgba(0,0,0,0.6)",
  padding: "22px 26px",
};
const mono: CSSProperties = { fontFamily: "Menlo, Monaco, 'Courier New', monospace" };

function Section({ at, title, children }: { at: number; title: string; children: React.ReactNode }) {
  const frame = useCurrentFrame();
  const t = easeOutCubic(progress(frame, at, at + 14));
  if (t <= 0) return null;
  return (
    <div style={{ opacity: t, transform: `translateY(${(1 - t) * 24}px)`, marginBottom: 18 }}>
      <div style={{ ...mono, fontSize: 24, color: "#ffcf7a", marginBottom: 8 }}>{title}</div>
      {children}
    </div>
  );
}

export function KiroScene() {
  const frame = useCurrentFrame();
  const vo = f(VO_LEAD);
  const atSpecs = vo + f(1.8);
  const atSteering = vo + f(7.2);
  const atHooks = vo + f(10.0);
  const atTests = vo + f(13.8);
  const cam = progress(frame, 0, 560);
  const enter = easeOutCubic(progress(frame, 0, 16));
  const typed = Math.max(0, Math.floor((frame - atHooks - 10) * 2.6));
  const count = (n: number) => Math.round(n * easeOutCubic(progress(frame, atTests, atTests + 30)));
  return (
    <AbsoluteFill>
      <ThreeCanvas width={WIDTH} height={HEIGHT} camera={{ fov: 50, near: 0.1, far: 240, position: [0, 4, 20] }} gl={{ antialias: true }}>
        <color attach="background" args={[PALETTE.night]} />
        <fog attach="fog" args={[PALETTE.night, 8, 50]} />
        <CameraRig position={[Math.sin(cam * 2.2) * 6, 4.2 - cam, 20 - cam * 8]} target={[0, 2.2, -6]} />
        <Lights />
        <World frame={frame} />
        <Pedestal />
        <Pumpkin frame={frame} charge={0.25} visible />
      </ThreeCanvas>
      <AbsoluteFill style={{ background: "rgba(8,4,14,0.55)" }} />
      <div style={{ ...panel, left: 64, top: 112, width: 980, height: 800, opacity: enter, transform: `perspective(2000px) rotateY(${(1 - enter) * 20}deg)` }}>
        <div style={{ ...mono, fontSize: 30, color: "#fff3d6", marginBottom: 16 }}>📁 .kiro/</div>
        <Section at={atSpecs} title={`specs/  — ${SPECS.length} milestones: requirements · design · tasks`}>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", columnGap: 24, rowGap: 2 }}>
            {SPECS.map((s, i) => {
              const t = progress(frame, atSpecs + 6 + i * 2, atSpecs + 12 + i * 2);
              return (
                <div key={s} style={{ ...mono, fontSize: 17, color: "#c9bde6", opacity: t, whiteSpace: "nowrap" }}>
                  ▸ {s}
                </div>
              );
            })}
          </div>
        </Section>
        <Section at={atSteering} title={`steering/  — ${STEERING.length} rule files`}>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
            {STEERING.map((s) => (
              <span key={s} style={{ ...mono, fontSize: 17, color: "#2a1200", background: "#ffcf7a", borderRadius: 6, padding: "3px 9px" }}>
                {s}
              </span>
            ))}
          </div>
        </Section>
        <Section at={atHooks} title={`hooks/  — ${HOOKS.length} hooks`}>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
            {HOOKS.map((s) => (
              <span key={s} style={{ ...mono, fontSize: 17, color: "#e8fff1", background: "rgba(67,255,176,0.16)", border: "1px solid rgba(67,255,176,0.5)", borderRadius: 6, padding: "3px 9px" }}>
                {s}
              </span>
            ))}
          </div>
        </Section>
      </div>
      <div style={{ ...panel, left: 1080, top: 112, width: 776, height: 330, opacity: easeOutCubic(progress(frame, atHooks, atHooks + 14)) }}>
        <div style={{ fontFamily: "Nunito", fontWeight: 800, fontSize: 26, color: "#fff3d6", marginBottom: 12 }}>🛡️ A hook blocked the agent</div>
        <div style={{ ...mono, fontSize: 19, color: "#7dff9a", background: "#050a06", borderRadius: 10, padding: "14px 16px", minHeight: 150, lineHeight: 1.5, wordBreak: "break-word" }}>
          {LOG.slice(0, typed)}
          {typed < LOG.length && frame >= atHooks + 10 ? "▌" : ""}
        </div>
        <div style={{ fontFamily: "Nunito", fontWeight: 600, fontSize: 18, color: "#a99cc8", marginTop: 10 }}>from docs/evidence/kiro-hooks.log</div>
      </div>
      <div style={{ ...panel, left: 1080, top: 470, width: 776, height: 442, opacity: easeOutCubic(progress(frame, atTests, atTests + 14)) }}>
        <div style={{ fontFamily: "Nunito", fontWeight: 800, fontSize: 26, color: "#fff3d6", marginBottom: 18 }}>✅ Automated tests</div>
        <div style={{ display: "flex", gap: 24 }}>
          {[
            { n: count(UNIT_AND_INTEGRATION), label: "unit + integration", sub: "integration on real PostgreSQL" },
            { n: count(BROWSER), label: "browser tests", sub: "Playwright, fake mic, camera and screen" },
          ].map((x) => (
            <div key={x.label} style={{ flex: 1, borderRadius: 14, background: "rgba(255,122,26,0.12)", border: "1px solid rgba(255,154,46,0.5)", padding: "18px 20px" }}>
              <div style={{ fontFamily: "Creepster", fontSize: 110, color: "#ffcf7a", lineHeight: 1, textShadow: "0 0 24px #ff7a1a" }}>{x.n}</div>
              <div style={{ fontFamily: "Nunito", fontWeight: 800, fontSize: 26, color: "#fff3d6", marginTop: 6 }}>{x.label}</div>
              <div style={{ fontFamily: "Nunito", fontWeight: 600, fontSize: 18, color: "#c9bde6", marginTop: 4 }}>{x.sub}</div>
            </div>
          ))}
        </div>
      </div>
    </AbsoluteFill>
  );
}
