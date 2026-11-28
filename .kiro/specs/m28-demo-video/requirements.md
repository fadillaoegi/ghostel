# Requirements — Milestone 28: the demo video (Remotion)

Written before the composition code, on 2026-11-28. The preparation script (`scripts/prepare-demo.ts`) was written a little earlier, while Kiro checked the inputs.

Owner request (2026-11-28, Indonesian): make the demo video, within the competition's length limit, with informative 3D motion. All footage and the voice-over are in `submission/`. Add background music that fits the app's theme. Add subtitles. Make it as informative as possible, so viewers understand easily. Use Remotion.

## Inputs
- The voice-over, recorded by the owner: `submission/VO/voice-over-ghostel-1.mp3` to `-9.mp3`, 116 s in total. It follows `submission/VOICEOVER.md`.
- The footage in `submission/footage/`, and the intro and outro made in M21.

## Rules that apply (`.kiro/steering/submission.md`)
- Under 3 minutes.
- It shows the project working, and says what problem it solves and for whom.
- Everything is in English.
- No unlicensed third-party trademarks or copyrighted music. The YouTube part of the owner's meeting recording is therefore **not used**; only 0:03–0:19 is (two real people in the meeting).
- No personal data on screen: the meeting recording is cropped to the app, without the menu bar, tabs, bookmarks or Dock.
- Every claim is true: the labels on screen only state what the repo proves.

## What
1. **About 2:30:** the intro, then 8 chapters (one per voice-over file), then the outro. The final "Check in. Hang out. Play till dawn." is spoken over the outro's tagline.
2. **3D motion that explains:**
   - Each chapter opens with a short card flying through Ghostel's 3D night graveyard, made with `@remotion/three`. It shows the chapter number and title.
   - The footage sits on a floating screen that swings in, in 3D perspective.
   - Labels appear on the side exactly when the voice says the matching words, for example "The server checks every step: walls, obstacles, speed limit".
   - A five-floor elevator panel lights up the floor being shown.
   - The Kiro chapter is a motion graphic of the real `.kiro/` folder: 26 spec folders, 7 steering files, 3 hooks, the real line from the hook log, and the real test counts.
   - A chapter progress bar runs along the top.
3. **Background music from the app's own themes**, synthesized offline (no samples): the lobby waltz, then on the floors chapter each floor's own theme as the footage cuts to it, the room theme, the diner swing, the gallery minuet and the rooftop nocturne. It ducks under the voice, with a soft whoosh into each chapter card.
4. **Subtitles:**
   - Burned in, with the current word highlighted, timed by whisper.cpp word timestamps of the owner's own recordings. Product names are corrected ("Ghostel", "Jack O'Bot").
   - Also an `.srt` file for YouTube.
5. **Honest labels:** the meeting recording is marked "Live site · two real guests". The two screenshots from automated tests are marked "Test screenshot · fake camera".

## Done when
- `submission/ghostel-demo.mp4` is rendered at 1920×1080 and 30 fps, under 3:00, with audio, and `submission/ghostel-demo.en.srt` exists.
- Frames from every chapter have been looked at, and the loudness of the voice and music measured.
- The package typechecks. The render log is stored in `docs/evidence/`.
