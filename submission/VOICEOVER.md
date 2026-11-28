# Demo video: voice-over script and edit plan

Written 2026-11-28 from the clips in `submission/` and `submission/footage/`. The target length is **2:52**; the rules allow less than 3 minutes.

The rules (`.kiro/steering/submission.md`) this follows:
- Show the project working.
- Say what problem it solves and for whom (Presentation and Potential Impact are 20% each).
- Everything in English.
- No unlicensed third-party trademarks or copyrighted music.
- Every claim must be true and backed by the repo.

Ghostel is entered in **Costume Contest** only, so the script never names the other categories.

About 330 words over about 160 seconds of speech (roughly 125 words per minute). That leaves room for pauses and for the music.

## Timeline

| Time | Clip (in → out) | On screen | Voice-over |
| --- | --- | --- | --- |
| 0:00–0:07 | `ghostel-intro.mp4` (whole) | Graveyard path, pumpkin explodes, GHOSTEL sign | *(no voice; the intro has its own sound)* |
| 0:07–0:22 | `footage/floor-1-grand-lobby.mp4` 0:00 → 0:15 | Walk through the Grand Lobby | "Video calls are great for meetings, but terrible for hanging out. There's nowhere to wander, nothing to discover, no reason to stay. So we built a place instead. Welcome to Ghostel: a haunted hotel in your browser." |
| 0:22–0:34 | `footage/frankenstein-haunted-mirror.mp4` 0:00 → 0:12 | Character creator, Frankenstein head, check-in | "No account, no download. Pick a name, dress up as a vampire, a werewolf or Frankenstein's monster, and check in. Everything you see is built in code from simple 3D shapes." |
| 0:34–0:54 | `footage/lobby-chat-four-guests.mp4` 0:04 → 0:24 | Four guests gather and chat | "Every guest you meet is a real person, moving in real time. The server checks every step, so nobody can teleport or walk through walls. Say hi, and your words float above your head and in the chat." |
| 0:54–1:18 | `floor-2-hall-of-portraits.mp4` 0:02 → 0:08, `floor-3-moonlit-greenhouse.mp4` 0:04 → 0:10, `floor-4-ghouls-diner.mp4` 0:04 → 0:10, `floor-5-rooftop-graveyard.mp4` 0:08 → 0:14 | Four floors, 6 s each | "Take the elevator to five floors: a hall of portraits whose eyes follow you, a moonlit greenhouse, a diner where you can order a midnight snack, and a rooftop graveyard above the city lights. Every floor has its own original music, played live in your browser." |
| 1:18–1:55 | `footage/POV_present.mp4` 0:05 → 0:20, 0:40 → 0:48, 1:00 → 1:14 (see the warnings below) | Two cameras at the table, share picker, shared video | "But Ghostel isn't just for wandering. Sit down at a table, and the hotel turns into a video meeting with the people at that table, and only them. Your microphone and camera stay off until you click. In a room, the owner can let a guest present: share a screen, play a video with its sound, or flip through PDF slides together." |
| 1:55–2:10 | `footage/skeleton-crew-game-kit.mp4` 0:04 → 0:12, 0:30 → 0:37 | Pumpkin Trivia, then Monster Pairs | "Bored of talking? Play Pumpkin Trivia or Monster Pairs together, or against Jack O'Bot when you're alone. Both games run on one small game kit, and the server keeps the score honest." |
| 2:10–2:24 | `footage/resurrection-night-desk.mp4` 0:12 → 0:19, `footage/frankenstein-haunted-mirror.mp4` 0:24 → 0:31 | Green terminal, then the ghost mirror | "And keep exploring: there's a 1987 terminal with a text adventure in the lobby, and a mirror upstairs that turns your webcam into a ghost, without sending your image anywhere." |
| 2:24–2:45 | **New, about 10 s:** a screen recording of the repo's `.kiro/` folder (specs, steering, hooks), then `floor-5-rooftop-graveyard.mp4` 0:14 → 0:24 | Kiro specs, then the rooftop | "Ghostel was built with Kiro. Almost every feature started as a spec, with requirements, design and tasks in the repo. Steering files hold our product and security rules, and hooks keep the agent in line, like the one that blocks git commands. More than two hundred fifty automated tests run against a real database." |
| 2:45–2:52 | `ghostel-outro.mp4` (whole) | "Thanks for checking in.", GHOSTEL, credits | *(no voice, or only:)* "Check in. Hang out. Play till dawn." |

## Where each claim comes from
- Five floors, the Diner snack, the eyes that follow you, the rooftop city, original music per floor: `README.md`, `docs/ASSETS.md`, and the floor clips.
- "Built in code from simple 3D shapes": `docs/ASSETS.md`. There are no model files.
- "The server checks every step": `security.md`, `packages/shared/src/movement.ts`, `apps/server/test/presence.test.ts`.
- "Only the people at that table": M20, `apps/server/test/calls.test.ts`.
- "Mic and camera off until you click": `voice.spec.ts`.
- "A video with its sound": M25, `present.spec.ts`. In Chrome or Edge you share a tab and tick "Share tab audio".
- "PDF slides": `present.spec.ts`.
- "Jack O'Bot", "one small game kit", "the server keeps the score": `docs/GAME-KIT.md`, `games.test.ts`.
- "Without sending your image anywhere": M16, `oddities.spec.ts`. The mirror's camera never leaves the device.
- "Almost every feature started as a spec": `.kiro/specs/README.md`. A few specs were written during or after the code; they say so. The script says "almost" for that reason.
- "A hook that blocks git commands": `docs/evidence/kiro-hooks.log` (blocked real calls on 2026-11-09 and 2026-11-19).
- "More than two hundred fifty automated tests run against a real database": 138 shared + 12 web unit tests, plus 104 server integration tests on PostgreSQL = 254 (`docs/evidence/checks-m27.txt`). There are also about 30 Playwright browser tests, which the script does not count.

## Fix before using the meeting clips
1. **The YouTube music video has to go.** `POV_present.mp4` and `POV_present_from_friends.mp4` share YouTube playing "I Just Couldn't Save You Tonight" (Ardhito Pramono ft. Aurélie Moeremans). The rules forbid copyrighted music and third-party trademarks without permission, and YouTube also tends to block or mute such videos.
   - Re-record the presentation part with your own content. The easiest choice is to open `submission/ghostel-intro.mp4` in a Chrome tab, share that tab with "Share tab audio", and let it play. The picture and the sound are Ghostel's own.
   - Or present PDF slides.
2. **Hide personal things:** the browser's bookmarks bar, the macOS menu bar and Dock (Ardhito, LinkedIn, Gmail and other bookmarks are readable). Record only the browser window, in full screen (⌃⌘F), with the bookmarks bar hidden (⇧⌘B).
3. **The meeting clips show the old meeting look** (purple panel, "Stand up"). The new full-screen, Zoom-style meeting (M27) is not deployed yet. After deploying, re-record so the video matches the app judges will open.
4. `POV_present_from_friends.mp4` ends on the OBS window (about 0:14 → 0:18). Cut before that.
5. The sound in `POV_present.mp4` is very quiet (about −48 dB). Lower it under the voice-over, or keep only the shared video's sound for a few seconds.

## Also recommended
- Re-render the outro with the live URL, so judges see where to go. In `submission/video`:
  `pnpm exec remotion render src/index.ts Outro ../ghostel-outro.mp4 --gl=angle --crf=18 --props='{"appUrl":"https://ghostel.fldev.co.id"}'`
- Music under the voice-over: the floor themes are original (`docs/ASSETS.md`). Record a few seconds of the lobby waltz from the app with the music on, or keep each clip's own sound low. The floor clips have no sound.
- Recording the voice: a quiet room, the phone or headset microphone about a hand away, and one take per row of the table. The pauses are easy to fix in the edit.
