import { AbsoluteFill, Html5Audio, Sequence, staticFile } from "remotion";
import { useFontsReady } from "../fonts";
import { Intro } from "../Intro";
import { Outro } from "../Outro";
import { INTRO, OUTRO } from "../timeline";
import captions from "./captions.json";
import { ChapterCard } from "./ChapterCard";
import { KiroScene } from "./KiroScene";
import { Backdrop, Callouts, FloorPanel, ProgressBar, Screen, Subtitles } from "./parts";
import { buildTimeline, CARD, SITE, type Captions, type ChapterTiming } from "./timeline";

export const TIMELINE = buildTimeline(captions as Captions);

/** Music level: lower while someone speaks, with short ramps; silent under the intro and outro (own sound). */
function musicVolume(frame: number): number {
  const t = TIMELINE;
  const abs = frame + INTRO.frames - 20;
  const fadeIn = Math.min(1, Math.max(0, (abs - (INTRO.frames - 20)) / 25));
  const fadeOut = Math.min(1, Math.max(0, (t.outroStart + 15 - abs) / 30));
  const ramp = 8;
  let duck = 0;
  for (const [a, b] of t.voiceWindows) {
    if (abs >= a - ramp && abs <= b + ramp) {
      const d = abs < a ? (abs - (a - ramp)) / ramp : abs > b ? (b + ramp - abs) / ramp : 1;
      duck = Math.max(duck, d);
    }
  }
  return fadeIn * fadeOut * (0.55 - 0.4 * duck);
}

function ChapterBody({ chapter }: { chapter: ChapterTiming }) {
  const def = chapter.def;
  if (def.kiro) return <KiroScene />;
  return (
    <>
      <Backdrop />
      <Screen chapter={chapter} />
      {def.floors ? (
        <>
          <FloorPanel chapter={chapter} />
          <Callouts items={def.callouts} top={560} max={1} />
        </>
      ) : (
        <Callouts items={def.callouts} />
      )}
    </>
  );
}

/** The demo video (M28): intro, eight chapters with the owner's voice-over, outro. */
export function Demo() {
  const fonts = useFontsReady();
  const t = TIMELINE;
  if (!fonts) return <AbsoluteFill style={{ background: "#0b0614" }} />;
  return (
    <AbsoluteFill style={{ background: "#0b0614" }}>
      <Sequence durationInFrames={INTRO.frames} name="Intro">
        <Intro />
      </Sequence>
      {t.chapters.map((c) => (
        <Sequence key={c.index} from={c.cardStart} durationInFrames={c.end - c.cardStart} name={`${c.index + 1} ${c.def.title}`}>
          <Sequence durationInFrames={CARD} name="Card">
            <ChapterCard index={c.index} title={c.def.title} kicker={c.def.kicker} total={t.chapters.length} />
          </Sequence>
          <Sequence from={CARD} name="Body">
            <ChapterBody chapter={c} />
          </Sequence>
        </Sequence>
      ))}
      <Sequence from={t.outroStart} durationInFrames={OUTRO.frames} name="Outro">
        <Outro appUrl={SITE} />
      </Sequence>

      <ProgressBar timeline={t} />
      <Subtitles cues={t.cues} />

      {t.chapters.map((c) => (
        <Sequence key={c.index} from={c.voStart} durationInFrames={c.voFrames + 30} name={`VO ${c.def.vo}`} layout="none">
          <Html5Audio src={staticFile(`vo/vo${c.def.vo}.wav`)} />
        </Sequence>
      ))}
      <Sequence from={t.outroVo.start} durationInFrames={t.outroVo.frames + 15} name="VO 9" layout="none">
        <Html5Audio src={staticFile("vo/vo9.wav")} />
      </Sequence>
      <Sequence from={INTRO.frames - 20} durationInFrames={t.outroStart - INTRO.frames + 40} name="Music" layout="none">
        <Html5Audio src={staticFile("demo-music.wav")} volume={musicVolume} />
      </Sequence>
    </AbsoluteFill>
  );
}
