# Design — M28

## Data flow
- `scripts/prepare-demo.ts` writes:
  - `public/footage/`: APFS clones of the screen recordings, and `pov-meeting.mp4`, trimmed and cropped with ffmpeg
  - `public/vo/vo1..9.wav`: ffmpeg `loudnorm` to −16 LUFS
  - `public/stills/`
  - with `--captions`, `src/demo/captions.json`: whisper.cpp `ggml-base.en` word timestamps, with name fixes. The JSON is committed, so rendering needs no whisper.
- `src/demo/timeline.ts` (pure, no React) computes every frame from `captions.json` and the chapter list:
  - chapters: the card (45 frames), then the body (voice-over at +0.3 s, body = voice-over length + 1 s)
  - the shots in each chapter (footage file, source start, start inside the body)
  - the labels (time in the voice-over), and the floor index for the elevator panel
  - the subtitle cues: up to 7 words, broken at punctuation or after a 0.6 s gap
  - the voice-over windows, for ducking the music
- `scripts/make-demo-music.ts` reads the same timeline. It renders `public/demo-music.wav` with the app's scores (`apps/web/src/ui/scores.ts`) and offline versions of every instrument in `music.ts`: music box, harpsichord, celesta, theremin, vibraphone, and the waltz, minuet, arp, pad and swing accompaniments. Each section has a 1.2 s crossfade, there are whooshes at the chapter cards, and the reverb is the same one as in `make-audio.ts`.
- `scripts/make-srt.ts` writes `submission/ghostel-demo.en.srt` from the timeline's cues.

## Composition `Demo` (`src/demo/Demo.tsx`)
- `Sequence` for the intro (the M21 `Intro` component, with its own sound).
- Then per chapter: `ChapterCard` (a `ThreeCanvas` with `World` and `Lights` from M21, a camera path per chapter, and the DOM title), and the body:
  - a background (night gradient, stars, fog)
  - `Screen`: a floating 3D panel (CSS `perspective` and `rotateY`/`rotateX` swing-in and drift) showing `OffthreadVideo` (muted, `trimBefore`) or an `Img` with a slow zoom, plus a source tag
  - `Callouts`: a side column of cards that slide in at their voice-over time
  - `FloorPanel` (chapter 4)
  - `KiroScene` (chapter 8): a 3D World backdrop with cards for specs, steering, hooks and tests
- The outro (`Outro` with `appUrl` set to `https://ghostel.fldev.co.id`).
- Global layers: `Subtitles` and the `ProgressBar`.
- Audio:
  - each voice-over as `Html5Audio` in its chapter
  - `demo-music.wav` over the whole video, `volume(frame)` 0.5 → 0.14 while the voice speaks (0.25 s ramps), and silent during the intro and outro, which have their own sound
- Every animated value is a pure function of the frame.
