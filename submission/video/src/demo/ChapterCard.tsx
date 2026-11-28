import { ThreeCanvas } from "@remotion/three";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { CameraRig } from "../three/CameraRig";
import { Pedestal, Pumpkin } from "../three/Pumpkin";
import { easeInOutCubic, easeOutCubic, progress } from "../three/random";
import type { Vec3 } from "../three/textPoints";
import { PALETTE } from "../three/textures";
import { Lights, World } from "../three/World";
import { HEIGHT, WIDTH } from "../timeline";
import { CARD } from "./timeline";

const mix = (a: number, b: number, t: number) => a + (b - a) * t;

/** A different flight through the night graveyard for each chapter (seeded by its index). */
function camera(index: number, frame: number): { position: Vec3; target: Vec3; roll: number } {
  const t = easeInOutCubic(progress(frame, 0, CARD));
  const side = index % 2 === 0 ? 1 : -1;
  const z0 = 30 - (index % 4) * 4;
  const x = side * mix(5.5, 1.2, t) + Math.sin(index * 1.7) * 0.6;
  const y = mix(5.2 - (index % 3) * 0.6, 3.0, t);
  const z = mix(z0, z0 - 9, t);
  return { position: [x, y, z], target: [side * -0.8, 2.2, z - 16], roll: side * mix(0.06, 0, t) };
}

/** The opening card of a chapter: a 3D flight with the chapter number and title. */
export function ChapterCard({ index, title, kicker, total }: { index: number; title: string; kicker: string; total: number }) {
  const frame = useCurrentFrame();
  const textIn = easeOutCubic(progress(frame, 4, 18));
  const out = progress(frame, CARD - 9, CARD);
  return (
    <AbsoluteFill style={{ background: PALETTE.night }}>
      <ThreeCanvas width={WIDTH} height={HEIGHT} camera={{ fov: 50, near: 0.1, far: 240, position: [0, 5, 30] }} gl={{ antialias: true }}>
        <color attach="background" args={[PALETTE.night]} />
        <fog attach="fog" args={[PALETTE.night, 10, 58]} />
        <CameraRig {...camera(index, frame)} />
        <Lights />
        <World frame={frame + index * 40} />
        <Pedestal />
        <Pumpkin frame={frame + index * 13} charge={0.15} visible />
      </ThreeCanvas>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 55%, rgba(5,2,10,0.15) 30%, rgba(5,2,10,0.85) 100%)" }} />
      <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", opacity: 1 - out }}>
        <div
          style={{
            fontFamily: "Nunito",
            fontWeight: 800,
            fontSize: 30,
            letterSpacing: 10,
            color: "#c4b5fd",
            opacity: textIn,
            transform: `translateY(${(1 - textIn) * 20}px)`,
          }}
        >
          CHAPTER {index + 1} / {total}
        </div>
        <div
          style={{
            fontFamily: "Creepster",
            fontSize: 150,
            lineHeight: 1.05,
            color: "#ffcf7a",
            textShadow: "0 0 30px #ff7a1a, 0 0 80px rgba(255,122,26,0.55)",
            opacity: textIn,
            transform: `perspective(900px) rotateX(${(1 - textIn) * 50}deg) translateZ(${(1 - textIn) * -200}px) scale(${1 + out * 0.15})`,
            marginTop: 8,
          }}
        >
          {title}
        </div>
        <div
          style={{
            fontFamily: "Nunito",
            fontWeight: 700,
            fontSize: 38,
            color: "#fff3d6",
            marginTop: 18,
            opacity: easeOutCubic(progress(frame, 12, 24)),
            textShadow: "0 2px 8px rgba(0,0,0,0.9)",
          }}
        >
          {kicker}
        </div>
      </AbsoluteFill>
      <AbsoluteFill style={{ background: "#05020a", opacity: out * 0.9 }} />
    </AbsoluteFill>
  );
}
