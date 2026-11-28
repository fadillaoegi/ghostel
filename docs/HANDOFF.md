# Handoff — 2026-11-28 21:59

## ✅ Just finished: M28 — demo video (Remotion)

The 2:28 demo video (`submission/ghostel-demo.mp4`) is rendered and ready. It includes:
- The owner's nine voice-over recordings (normalized to −16 LUFS)
- 8 chapters with 3D motion: flying cards, floating screens, animated labels timed to the voice, floor panel, progress bar
- Chapter 8 "Built with Kiro": real `.kiro/` contents, the guard hook's real log line, real test counts
- Background music: Ghostel's own floor themes synthesized offline, ducked under the voice
- Burned-in subtitles (word-level timing from whisper.cpp), and `.srt` for YouTube
- Duration: 147.84 s (2:28), under the 3-minute limit
- Loudness: −16.7 LUFS integrated
- Render log: `docs/evidence/render-demo-m28.log` (exit code 0)

The spec (`m28-demo-video/`) was written first. The script (`scripts/prepare-demo.ts`) prepares inputs: APFS clones of the footage, the owner's meeting clip trimmed and cropped (0:03–0:19 only, no bookmarks or Dock), voice-over normalized, and whisper.cpp word timestamps (product names corrected: "Ghostel", "Jack O'Bot"). The music script (`make-demo-music.ts`) renders 136 s of the app's themes offline, section by section along the timeline, with crossfades and whooshes. The subtitle script (`make-srt.ts`) writes the SRT.

Package scripts:
- `pnpm --filter @ghostel/video prepare:demo [--captions]`
- `pnpm --filter @ghostel/video music:demo`
- `pnpm --filter @ghostel/video srt:demo`
- `pnpm --filter @ghostel/video render:demo` runs all of the above plus the Remotion render

## Open items
None. The demo video is done and meets the competition rules.

## If the owner re-records the meeting after M27 is deployed
The meeting clips in the current video show the old meeting UI (purple panel, "Stand up"). After deploying M27 (Zoom-style meeting), re-record `POV_present.mp4` and run `pnpm render:demo` again. The script will re-crop and re-render automatically.

## Notes
- The meeting clips the owner recorded earlier (`POV_present.mp4` and `POV_present_from_friends.mp4`) contained a YouTube music video and personal bookmarks. Those are not used; only 0:03–0:19 of the first clip is used (two real guests in the meeting, before the YouTube share), cropped to the app window.
- The intro and outro (M21) have their own soundtracks; the demo composition plays them at their original volume and mutes the demo music during those sections.
- Whisper.cpp (`whisper-cli` with `ggml-base.en.bin`) was installed via Homebrew for subtitle timing. The word JSON is committed (`src/demo/captions.json`), so rendering needs no whisper.
