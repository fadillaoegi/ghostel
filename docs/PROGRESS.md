# Progress

**28 milestones done.** The demo video (`submission/ghostel-demo.mp4`, 2:28) is rendered. Latest entry at the bottom of this file.

| # | Milestone | Status |
| --- | --- | --- |
| 1 | Low-poly character creation and guest name | Done 2026-11-07 |
| 2 | Explorable building, other guests visible in realtime | Done 2026-11-07 (Grand Lobby only) |
| 3 | Chat in the central hall | Done 2026-11-07 |
| 4 | Rooms: create, lock, password (checked on server) | Done 2026-11-07 |
| 5 | Voice inside rooms | Done 2026-11-07 |
| 6 | One polished shared game (Pumpkin Trivia, confirmed) + game system | Done 2026-11-07 |
| 7 | Decoration, atmosphere, NPC ghosts | Done 2026-11-07 |
| 8 | Second game or proximity voice | Not started (replaced for now by the owner's requests: floors and music in M8, doors, city and monsters in M9) |
| M16 | Haunted Mirror and Night Desk terminal | Done 2026-11-10 |
| M17 | Ghostel Game Kit and Monster Pairs (also covers milestone 8's "second game") | Done 2026-11-10 |

## 2026-11-07 — Milestone 1 (spec `m1-check-in-and-lobby`)
Owner-defined acceptance criteria and their evidence:

| Criterion | Evidence |
| --- | --- |
| Reload keeps name and look | `session.test.ts` "keeps name and look after a reload"; E2E reloads Bob and checks name, head and hat |
| Two guests cannot change each other's profile | `session.test.ts` "two guests cannot change each other's profile" (also forged token) |
| Position cannot leave the building with fake values | `movement.test.ts` grid sweep + teleport/NaN tests; `presence.test.ts` "never lets a fake position leave the building" |
| Invalid name rejected by server with a clear message | `session.test.ts` profile validation; E2E calls the API directly and checks the 400 message |
| Looks good on desktop and phone | `docs/evidence/screenshots/` (reviewed by eye, see HANDOFF for known visual issues) |

Check results (from `docs/evidence/*.txt`, all exit code 0): typecheck, 43 unit tests, 24 server integration tests, build, 3 Playwright tests.

## 2026-11-07 — Milestone 3 (spec `m3-lobby-chat`)

| Criterion | Evidence |
| --- | --- |
| A message appears in the other guest's log and as a bubble above the sender | `e2e/chat.spec.ts` "guests chat in the lobby with speech bubbles"; `chat.test.ts` broadcast test |
| Empty, too-long and flooded messages are rejected and never reach others | `chat.test.ts` (invalid, rate limit across two tabs, forged sender); E2E flood test |
| Rename changes new messages only | `chat.test.ts` "uses the new name for new messages only" |
| Late joiner sees recent history | `chat.test.ts` + E2E "Late Lantern" |
| Desktop and phone | `docs/evidence/screenshots/desktop-lobby-chat.png`, `phone-lobby-bubble.png`, `phone-chat-sheet.png` |

Check results (all exit code 0): typecheck, 53 unit tests, 30 server integration tests, build, 6 Playwright tests.

## 2026-11-07 — Milestone 4 (spec `m4-rooms`)

| Criterion | Evidence |
| --- | --- |
| A password never appears in API responses, WebSocket messages or browser storage | `rooms.test.ts` "creates and lists rooms without ever exposing…" and "password rooms…" (checks every server message); E2E checks localStorage, sessionStorage and cookies |
| Wrong passwords never let a guest in; guessing is throttled | `rooms.test.ts` "password rooms: required, wrong, right, and throttled guessing"; E2E wrong-then-right flow |
| Guests outside a room cannot read its chat or see its occupants move | `rooms.test.ts` "isolates chat and movement…"; E2E: Larry in the lobby never sees the room chat or room nametags |
| Only the owner can rename, re-lock or delete | `rooms.test.ts` "only the owner can change or delete a room" (403/404) |
| Desktop and phone | `docs/evidence/screenshots/desktop-room-*.png`, `desktop-door-prompt.png`, `phone-create-room.png`, `phone-room-ballroom.png` |

Stored hashes are argon2id (`$argon2id$v=19$m=19456,t=2,p=1$…`). Check results (all exit code 0): typecheck, 67 unit tests, 43 server integration tests, build, 8 Playwright tests.

## 2026-11-07 — Milestone 5 (spec `m5-voice`)

| Criterion | Evidence |
| --- | --- |
| Two guests in a room hear each other | `e2e/voice.spec.ts`: WebRTC connects ("1 connected" on both sides) and each side detects the other's fake-microphone beep (`data-voice="speaking"`) |
| Lobby and other rooms never receive signaling or mute states | `voice.test.ts` "relays signals only between call members…", "shares mute state with the room only" |
| In the room but not in the call: cannot signal the call | `voice.test.ts` (listener case) |
| Leaving the room ends that guest's call | `voice.test.ts` "leaving the room, closing the tab or deleting the room ends the call"; E2E "Back to lobby" drops the peer and its audio element |

Check results (all exit code 0): typecheck, 73 unit tests, 51 server integration tests, build, 9 Playwright tests. Voice was verified only on localhost with a fake microphone.

## 2026-11-07 — Milestone 6 (spec `m6-pumpkin-trivia`)

| Criterion | Evidence |
| --- | --- |
| A solo guest plays a full game against the bot and reaches the podium | `e2e/trivia.spec.ts` solo test (3 fast rounds, podium, Play again); `games.test.ts` solo full game |
| Two guests see the same question and the same results | `e2e/trivia.spec.ts` two-player test (desktop + phone); `games.test.ts` two players |
| No message during a question contains the correct answer | `trivia.test.ts` "never reveals…"; `games.test.ts` checks every question-phase message for `correct`, `picks`, `gained` |
| Wrong-round, second and spectator answers are ignored | `trivia.test.ts` "accepts one answer per player and round…"; `games.test.ts` late spectator |
| Desktop and phone | `docs/evidence/screenshots/desktop-trivia-*.png`, `phone-trivia-*.png` |

Check results (all exit code 0): typecheck, 86 unit tests, 57 server integration tests, build, 11 Playwright tests.

## 2026-11-07 — Milestone 7 (spec `m7-atmosphere`)

| Criterion | Evidence |
| --- | --- |
| A first-time solo visitor sees moving ghosts, is greeted by name and finds rooms right away | `e2e/atmosphere.spec.ts` (4 NPC tags, Wisp moves, Mortimer's greeting with the guest's name, 3 house rooms, The Host in Pumpkin Trivia Hall) |
| NPC tags never count as guests | Same test checks "1 guest haunting" and zero guest name tags; all earlier presence tests still pass |
| House rooms cannot be changed by any guest | `house.test.ts` (403 on PATCH and DELETE, seeding idempotent) |
| NPCs stay inside the walls | `npcs.test.ts` (every path sampled every 0.25 s for 10 minutes) |

Check results (all exit code 0): typecheck, 91 unit tests, 60 server integration tests, build, 13 Playwright tests.

## 2026-11-07 — Deployment preparation (no deploy yet: needs the owner's Render and Neon accounts)
- `render.yaml` (Blueprint), `.node-version`, `.github/workflows/keep-alive.yml`, `docs/DEPLOY.md`.
- `TRUST_PROXY` became a hop count. A test shows that a forged `X-Forwarded-For` header cannot dodge rate limits.
- `pnpm test:prod`: the production build with `NODE_ENV=production` passes: `__Host-` Secure HttpOnly cookie, CSP and security headers, no console or CSP errors, cache headers, SPA fallback.
- The Render build command was simulated from a clean copy of the repo with `NODE_ENV=production` in the environment: install and build succeeded.

## 2026-11-08 — Milestone 8: floors, music, candy hunt (spec `m8-floors-and-music`, owner request)

| Criterion | Evidence |
| --- | --- |
| Changing floors changes the scene, the guests, the chat and the music | `e2e/floors.spec.ts` (place names, NPCs, floor chat not seen in the lobby); `floors.test.ts` (channel isolation); `themeFor` unit test |
| A candy cannot be collected from another floor or from far away, even with a forged message | `floors.test.ts` "refuses candies that are far away or on another floor", "unknown candy ids count as invalid" |
| The crown is locked until 12/12, then selectable | `floors.test.ts` crown test; E2E sees the locked crown chip |
| All earlier tests still pass | full runs in `docs/evidence/` |

Check results (all exit code 0): typecheck, 100 shared + 7 web unit tests, 69 server integration tests, build, 16 Playwright tests, production smoke test.

## 2026-11-08 — Milestone 9: monster variety, night city, room doors (spec `m9-monsters-city-doors`, owner request)

Owner request: rooms reachable on floors 2 and 3 so guests can arrange to meet "on floor 2, room B"; a city at night visible below the rooftop; more ghost and monster variety for NPCs and in the character creator. The agent proposed door codes (1A–1D lobby with the house rooms in 1A–1C, 2A–2F, 3A–3D, walk up and press E) and the owner agreed.

| Criterion | Evidence |
| --- | --- |
| Every room has exactly one door code; taken doors and full floors are refused | `apps/server/test/doors.test.ts` (first free door, requested door, 409 `door_taken` / `floor_full`, unknown doors, rooms cannot move, delete frees the door, unique constraint) |
| Door labels are live and reach only guests on that floor | `doors.test.ts` "door labels reach only the guests on that floor, live" |
| Leaving a room puts you in front of its door | `doors.test.ts` exit test; `e2e/rooms.spec.ts` (Vic and Finn step out at 2B / 3B) |
| Meeting at a door code works in the browser | `e2e/rooms.spec.ts`: Olga books 2B, Larry rides to floor 2, walks to 2B, sees "Press E to enter 2B · Witching Hour", gets the password prompt, later the locked toast; floor 3 test books vacant door 3B with E and a friend walks in |
| Existing rooms get doors when the migration runs (house rooms first) | `doors.test.ts` "migration 004_room_doors" (19 rooms, 14 doors, oldest kept) |
| Unused guest rooms are released, house and occupied rooms never | `doors.test.ts` releaseStale test |
| New monster parts are accepted by the server and saved | `e2e/lobby.spec.ts` "monster costume parts are saved by the server…" (vampire, pirate, bat wings, then werewolf and fur, kept after reload) |
| NPC variety on every floor | `e2e/atmosphere.spec.ts` (5 lobby NPCs), `e2e/floors.spec.ts` (two NPCs per upper floor); `npcs.test.ts` and `floors.test.ts` keep every NPC path inside the walls |
| Night city under the rooftop | screenshot `docs/evidence/screenshots/desktop-floor4-rooftop.png` (visual only, no automated assertion) |

Check results (all exit code 0): typecheck, 104 shared + 7 web unit tests, 80 server integration tests, build, 18 Playwright tests, production smoke test.

Test changes worth knowing: E2E walks to a door now hold the key until the door prompt shows (instead of a fixed time), and `TRIVIA_FAST` questions last 12 s instead of 6 s. Both failed once on a busy machine, where slow frames (dt clamped to 0.1 s) cover less ground.

## 2026-11-08/09 — Milestones 10–14 (owner requests)

Owner requests, in Indonesian, summarised:
- A canteen on floor 4 with many tables to chat at, and the rooftop moved to floor 5.
- Responsive phone play in portrait and landscape, with an analog stick like a gamepad.
- Presentations in rooms like Zoom: both screen sharing and PDF slides, everyone may present with the room owner's approval.
- Open the camera.
- A long table in every room with as many seats as the member count chosen at creation.
- Tables for 2 and 4 on every floor; sitting at one connects you to whoever sits there, in a Zoom-like view.

Confirmed choices: rooms hold 2–8 guests; mic and camera off until clicked; one call per room, one call per floor table. The owner also agreed that the "no video" product rule changes (now in `product.md` and `security.md`).

| Milestone | Spec | Evidence |
| --- | --- | --- |
| M10 Ghoul's Diner (floor 4), rooftop on floor 5 | `m10-canteen-and-rooftop` | `tables.test.ts`, `floors.test.ts` (five floors, walkable tables, candies, NPCs); server `floors.test.ts` "Ghoul's Diner" (order at the counter only, cooldown, unknown snack invalid, expiry, other floors never see it); `e2e/diner.spec.ts`; screenshots `desktop-floor4-diner.png`, `desktop-diner-menu.png`, `desktop-diner-snack.png`, `desktop-floor5-rooftop.png` |
| M11 phone gamepad, landscape, physical gamepads | `m11-mobile-gamepad` | `e2e/mobile.spec.ts` (portrait action button, landscape fit checks and stick movement, fake gamepad A/B); screenshots `phone-gamepad-portrait.png`, `phone-landscape-*.png` |
| M12 seats, table calls, meeting view, room capacity | `m12-seats-and-meetings` | server `calls.test.ts` (reach, taken chair, invalid table, call membership and isolation, media, disconnect/elevator, room call and capacity, SDP limit); `rooms.test.ts` capacity rules; shared seat tests; `e2e/voice.spec.ts` (real audio between two browsers, meeting view), Diner table test; screenshots `desktop-meeting-room.png`, `desktop-meeting-table.png` |
| M13 camera | `m13-camera` | `e2e/voice.spec.ts` (fake camera shown in the other guest's tile with a non-zero video width; no video elements after leaving) |
| M14 presentations | `m14-presentation` | server `presentations.test.ts` (approval rules, screen only for the approved presenter, upload 403/415/413, download only inside the room, page turns, cleanup, Origin); `e2e/present.spec.ts` (PDF slides with approval and page turns; screen share seen live); screenshots `desktop-present-request.png`, `desktop-present-slides.png`, `desktop-present-screen.png` |

Check results, run in order on 2026-11-09 (all exit code 0):
- typecheck
- 116 shared + 8 web unit tests
- 87 server integration tests
- build
- 25 Playwright tests (8.2 min)
- production smoke test

Not verified: calls, camera and screen sharing between two real devices on different networks (needs HTTPS hosting, maybe TURN); the physical gamepad on real hardware (tested with a fake `navigator.getGamepads`); the layout on a real phone.

## 2026-11-10 — Milestone 16: the Haunted Mirror and the Night Desk (spec `m16-mirror-and-night-desk`, owner request)

Owner request: stay in Costume Contest, but add parts that echo the other categories. Start with Frankenstein and Resurrection; decide on Skeleton Crew later.

| Criterion | Evidence |
| --- | --- |
| The mirror asks for the camera only after a click, video only | `e2e/oddities.spec.ts` (a `getUserMedia` spy records no stream before the click, then exactly one stream with 1 video and 0 audio tracks) |
| The mirror's camera stops when the guest walks away or clicks again | Same test: every recorded track is `ended` after walking away, and again after an on/off click |
| The mirror stream never reaches a call or the server | By design: `apps/web/src/ui/mirrorCam.ts` does not import `CallClient`, and the guest is not in a call. No automated network check. |
| The terminal is an obstacle with a walkable prompt; NPCs, candies and other prompts unaffected | `packages/shared/test/nightdesk.test.ts`; existing `tables.test.ts`, `npcs.test.ts` and the `movement.test.ts` grid sweep (which caught a wall-side push-out problem; fixed by extending the desk box into the wall) |
| The story can be finished; locked door, ledger and input limits work | `nightdesk.test.ts` (12 tests); E2E plays it to "CHECKOUT COMPLETE … 11 MOVES" |
| Typing in the terminal does not move the avatar | E2E: after N/S/E/W commands and Escape the terminal prompt is still shown |
| Looks right | Screenshots `desktop-night-desk-lobby.png`, `desktop-night-desk.png`, `desktop-mirror-camera.png` (reviewed; the desk and screen were enlarged after the first review) |

Check results, run in order on 2026-11-10 (all exit code 0):
- typecheck
- 128 shared + 8 web unit tests
- 87 server integration tests
- build (web JS 1,473 kB, 405 kB gzip)
- 27 Playwright tests (2.7 min)
- production smoke test

Not verified: the mirror with a real camera (only Chromium's fake camera); the terminal on a real phone keyboard.

## 2026-11-10/11 — Milestone 18: brighter lighting (spec `m18-brighter-lighting`, owner request "too dark")

- **What changed:**
  - Renderer exposure went to 1.15. Signs and screens are `toneMapped={false}`, so they keep their glow.
  - The fog now starts later (20–60 instead of 16–46).
  - Ambient and hemisphere light went up in the lobby, rooms, gallery, greenhouse and rooftop.
  - The lobby floor checker is lighter.
  - No new point lights. A first version with two extra point lights slowed the browser tests, so they were removed (see `tasks.md`).
- **Measured:** `scripts/measure-brightness.mjs` takes the mean luma of the middle of each screenshot. `docs/evidence/brightness-before-m18.txt` and `brightness-after-m18.txt` hold the numbers.
  - Rooms went from 8.7–10.5 to 15.1–17.7.
  - The phone lobby went from 8.0 to 27.0.
  - Floors 2, 3 and 5 rose by 4 points each.
  - One lobby view went from 25.4 to 23.9, because avatar positions differ between runs.
- **Checks (2026-11-11):**
  - typecheck exit 0; 136 shared + 8 web unit tests; 90 server integration tests; build exit 0.
  - **Full E2E, stored run (2026-11-11 09:33, load 2.9 at the start): 29 passed, exit 0** (`docs/evidence/test-e2e.txt`). The production smoke test passed too.
  - Earlier full and single-spec runs at load averages of 19 to 97 failed the door 2B walk in `rooms.spec.ts`. The load came from macOS storage scanning processes (`StorageManagementService`, `Storage.appex`), about 150% CPU for 1–2 days.
  - `rooms.spec.ts` run alone passed fully in 3 of 15 runs at loads between 18 and 97. The runs covered three variants: with the extra point lights, without them, and with a test-helper change that was then reverted.

## 2026-11-12 — Milestone 19: smoother frame rate (spec `m19-smoother`, owner request "the app lags a bit")

- **Measured first:** `scripts/perf-probe.mjs` visits every scene in Chromium (Metal) and reports fps, frame-time percentiles, main-thread time and WebGL draw calls per frame. The before and after numbers are in `docs/evidence/perf-before-m19.txt` and `perf-after-m19.txt`.
- **Changes:**
  - The render pixel ratio is at most 1.5 (it was up to 1.75), and drei `PerformanceMonitor` steps it down to 1 when frames come too slowly.
  - The lobby has 5 point lights instead of 8: the two far corner pumpkins and the Night Desk no longer cast light, but still glow.
  - The lobby's 8 windows and 6 pillars are merged into one mesh per material (`apps/web/src/three/merge.ts`).
- **Result (Retina, Apple M1):**
  - Lobby: 35.0 → 57.0 fps, and the 95th-percentile frame went from 50 ms to 16.8 ms.
  - Other scenes: 44–56 → 58–60 fps.
  - Lobby draws per frame: 450 → 397.
- **Checks (2026-11-12):**
  - typecheck exit 0; 136 shared + 8 web unit tests; 90 integration tests; build exit 0; production smoke test 1 passed.
  - Full E2E: **29 passed** in a run started at load 2.5.
  - An earlier run during a load spike (load average up to 171; `airportd` at about 118% CPU) failed 3 browser tests. It is kept as `test-e2e-failed-under-load-2026-11-12.txt`.

## 2026-11-12 — Milestone 20: room meetings happen at the long table (spec `m20-room-meetings-at-the-table`, owner request)

Owner request, with a screenshot: when you sit at the meeting table you enter the Zoom-like page, and when you stand up you leave it. But a standing guest could still present.

- **New rule** (it replaces the M12/M14 room rule; `product.md`, `security.md` and `architecture.md` are updated):
  - A room's call and presentations belong to the guests seated at its long table (call key `room:<id>#long`).
  - Standing guests have no call controls. They cannot ask, present or watch, and they cannot download the slides.
  - Standing up ends your request and your presentation.
- **Evidence:**
  - `apps/server/test/calls.test.ts` "a room's call is its long table…": nobody is in a call on entering; seated guests only; a standing guest gets and sends no signals; standing leaves the call.
  - `apps/server/test/presentations.test.ts`: the existing cases now run with seated guests. A new test covers standing guests, who cannot ask, decide or download, and a presenter who stands up, which ends the presentation.
  - `e2e/voice.spec.ts`: the room meeting test covers the hint and no controls while standing, then sitting, mic, camera, standing up and the peer connection closing.
  - `e2e/present.spec.ts`: both guests sit first; a folded meeting keeps a live screen share; the presenter standing up ends it.
  - Screenshots: `desktop-room-standing.png` (the hint) and `desktop-present-folded.png`. `desktop-present-minimized.png` showed the removed floating panel and was deleted.
- **Checks (2026-11-12):**
  - typecheck, 136 + 8 unit tests, **91** integration tests, build and the production smoke test pass.
  - E2E: no single full run passed after M20 (details and kept outputs in the M20 `tasks.md`).
    - One full run is invalid: Kiro overlapped it with a build.
    - One failed 3 tests while the machine's load rose to 39.
    - The failed specs passed when re-run on their own (5 of 5, `test-e2e-rerun-present-rooms.txt`).

## 2026-11-14/15 — Milestone 21: intro and outro for the demo video (spec `m21-video-intro-outro`, owner request)

Owner request: an intro and a closing animation for the demo video, with deep 3D motion, an explosion and sound that fits the app, made with Remotion, in the `submission` folder.

- **New package** `submission/video` (`@ghostel/video`): Remotion 4.0.543 with `@remotion/three`, two compositions (`Intro`, `Outro`), each 7 s at 1920×1080 and 30 fps.
  - Intro: the camera flies down a graveyard path to a jack-o'-lantern, with a dolly zoom while it charges. The pumpkin explodes into 420 shards, and the shards fly together into the "GHOSTEL" sign. Then the tagline.
  - Outro: the lit sign flickers and explodes into embers and bats, then the credits.
  - Every frame is a pure function of the frame number (seeded randomness).
- **Sound:** an offline synthesizer script plays the app's lobby waltz on the same music-box and celesta recipes as the app. Around it are a boom, crackles, a riser, a whoosh and a neon hum that follows the sign's flicker frame by frame. No samples.
- **Output:** `submission/ghostel-intro.mp4` and `submission/ghostel-outro.mp4`, plus `submission/README.md` (timeline, re-render, licenses).
- **Checks:** both renders exit 0. `ffprobe`: 210 frames, 7.02 s, H.264 and AAC stereo. Root typecheck exit 0. One frame per second was reviewed (`docs/evidence/screenshots/video-*-frames.jpg`). Details are in the M21 `tasks.md`.
- **License:** Remotion is not open source (free for individuals and companies of up to 3 people); recorded in `docs/ASSETS.md`. The owner still has to confirm he is eligible.

## 2026-11-16 — Milestone 22: TURN relay so calls connect across networks (spec `m22-turn-relay`, bug report)

The owner deployed Ghostel at https://ghostel.fldev.co.id (behind Cloudflare). At a table, both guests saw each other's tiles, but the pill said "0 connected", the other camera stayed black and there was no sound.

- **Cause:** the site and WebSocket work (health OK, Live, chat arrives), so signaling is fine. The peer connection itself never connects. Production only had Google's STUN server, which cannot get through carrier-grade or symmetric NAT (common on mobile data). That needs a TURN relay.
- **Change:**
  - The server hands out short-lived TURN credentials (`TURN_URLS`, `TURN_SECRET`, `TURN_TTL_SECONDS`, coturn `use-auth-secret`), only to checked-in guests and without the guest ID. It refuses bad TURN settings at startup.
  - The browser fetches the ICE list again after half the TTL.
  - `deploy/coturn/`: an example config that blocks relaying to private addresses and sets quotas, plus a compose file. `docs/DEPLOY.md` has a TURN section (Cloudflare "DNS only", firewall, check).
- **Checks:** 100 integration tests, typecheck and build pass. Against a local coturn, `scripts/turn-probe.ts` got a relay candidate with the right secret, none with a wrong one, and sent data through the relay. Details are in the M22 `tasks.md`.
- **Open:** the owner deploys coturn on the VPS and tests mobile data against Wi-Fi.

## 2026-11-18 — Milestone 23: chat shows 15 messages, infinite scroll, daily reset (spec `m23-chat-paging-daily-reset`, owner request)

- The chat panel shows the newest 15 messages. Scrolling to the top, or clicking "↑ Earlier messages", loads 15 older ones from the server and keeps the reader's place.
- The server sends 15 messages on entering a channel and answers page requests only from the guest's own channel. It keeps up to 500 messages per channel per day.
- Every channel's chat is emptied at 00:00 WIB. Connected guests get `chat_reset` and see an empty panel.
- Checks:
  - Typecheck exit 0.
  - 138 shared + 12 web unit tests, and 103 integration tests (including `chat-paging.test.ts`).
  - Build exit 0.
  - `chat.spec.ts` 4 of 4, including a new E2E for infinite scroll.
- Fixed on the way: the M22 typecheck had not really covered `scripts/turn-probe.ts` (see the correction in the M22 `tasks.md`).

## 2026-11-18 — Milestone 24: the 3D view recovers after a lost WebGL context (spec `m24-webgl-context-recovery`, bug on the live site)

- Owner report from Android Chrome: the screen went blank white while the HUD and meeting kept working.
- Reproduced with `e2e/context-loss.spec.ts`: after `WEBGL_lose_context`, the middle of the screen went from mean luma 20 to 253, and nothing recovered.
- Fix: `useContextGuard` shows a dark "Relighting the candles…" layer. It waits 2 s for the browser to restore the context, then mounts a fresh canvas. It also checks when the tab becomes visible, and offers "Reload" after 3 failed tries in a minute. No reload is needed: the guest stays connected, seated and in the call.
- The E2E test passes in both cases (`test-e2e-context-loss.txt`).
- Full E2E: 29 of 31. The two `rooms.spec.ts` failures came while the load rose to 29 and 98 (details in the M24 `tasks.md`).

## 2026-11-18 — Milestone 25: sound with a screen presentation (spec `m25-screen-share-audio`, owner request)

- Screen sharing asks for the tab's or system's sound too. Guests at the table hear it on their own player, with a volume slider and mute. Voice stays separate.
- The meeting shows "🔊 Sharing sound" or "🔇 no sound", with a hint to tick "Share tab audio". The frame rate goes up to 15–30 fps for smooth video.
- `present.spec.ts` 2 of 2, and `voice` and `oddities` 4 of 4. Typecheck, unit tests and build pass.

## 2026-11-19 — Demo footage: the Haunted Mirror (Frankenstein echo)

- `pnpm footage` records scripted walk-throughs of the production build as 1080p30 MP4s (`footage/`, `playwright.footage.config.ts`).
- First clip: `submission/footage/frankenstein-haunted-mirror.mp4`, 41 s, no sound. It goes from check-in as Victor with the Frankenstein head, to floor 2, to the mirror, camera on (ghost reflection), and camera off. See `submission/README.md`.
- 2026-11-19, later: two more clips for the other category echoes.
  - `resurrection-night-desk.mp4` (49 s): the Night Desk terminal played to the end.
  - `skeleton-crew-game-kit.mp4` (50 s): Pumpkin Trivia, then Monster Pairs, on the same game kit.
  - Evidence: `docs/evidence/footage-resurrection-skeleton.txt`.
- 2026-11-19, afternoon: a walk-through clip for each floor: `floor-1-grand-lobby.mp4` to `floor-5-rooftop-graveyard.mp4` (18–28 s each, `footage/floors.footage.ts`). Floors 3 and 4 were re-recorded at low load (`docs/evidence/footage-floors.txt`).
- 2026-11-21: `lobby-chat-four-guests.mp4` (38 s). Live lobby chat with four costumed guests, three of them scripted friends over WebSocket (`footage/lobby-chat.footage.ts`, `docs/evidence/footage-lobby-chat.txt`).

## 2026-11-24/25 — Milestone 26: iPhone listeners hear the call (spec `m26-iphone-voice-autoplay`, owner report)

- The owner's friend on an iPhone saw no camera and heard nothing. The main cause between mobile data and Wi-Fi is the missing TURN relay on the VPS (M22, a deployment step).
- Code fix for iPhones: remote voices whose autoplay Safari refuses are started on the next tap. Ghostel also listens to `touchend` and `click`, which WebKit needs for user activation.
- A first, broader attempt broke two call E2E tests. An A/B control and a bisect found the cause, and the narrower fix passes (see the M26 `tasks.md`).

## 2026-11-28 — Milestone 27: full-screen, Zoom-style meeting with its own chat (spec `m27-zoom-meeting`, owner request)

- Sitting at a table opens a full-screen meeting in Zoom's look:
  - gallery of 16:9 tiles with a green active-speaker frame and the costume badge
  - a filmstrip above a shared screen
  - bottom toolbar: Mute, Start Video, Participants, Chat, Present, Hotel, and a red Leave
  - Chat and Participants sidebars
  - "Hotel" folds it to show the 3D hotel, which stops rendering while the meeting covers it
- New meeting chat: only the people in that call receive it, it is never shown as speech bubbles, and nothing is stored (Zoom's default). The server test proves outsiders get nothing.
- Checks: typecheck, 138 + 12 unit tests, 104 integration tests and the build pass. Call, presentation and phone specs passed 9 of 9 in one run. The Diner table walk stays flaky under load (see the M27 `tasks.md`).

## 2026-11-28 — Milestone 28: demo video (Remotion) (spec `m28-demo-video`, owner request)

The 2:28 demo video for the Kiroween 2026 competition, made with Remotion and `@remotion/three`. It includes the intro (M21), 8 chapters with 3D motion (flying cards, floating screens, animated labels timed to the voice, floor panel, progress bar), chapter 8 "Built with Kiro" (the real `.kiro/` folder, guard hook log, test counts), background music from Ghostel's own themes synthesized offline (lobby waltz, floor themes, room, diner swing) and ducked under the voice, burned-in subtitles (word-level timing from whisper.cpp), and the outro. The owner's 9 voice-over recordings (116 s total) were normalized to −16 LUFS and transcribed with whisper.cpp for subtitle timing. The meeting clip was trimmed (0:03–0:19 only, before the YouTube share) and cropped (no bookmarks, menu bar or Dock). The video is 2:28 (under 3 minutes), 1920×1080 at 30 fps, H.264+AAC, −16.7 LUFS integrated. Subtitles are also in `submission/ghostel-demo.en.srt` for YouTube.

**Files:** `submission/ghostel-demo.mp4`, `submission/ghostel-demo.en.srt`, `submission/video/src/demo/`, `submission/video/scripts/{prepare-demo,make-demo-music,make-srt,synth}.ts`  
**Spec:** `.kiro/specs/m28-demo-video/` (written before the code)  
**Evidence:** `docs/evidence/render-demo-m28.log` (exit code 0)  
**Checks:**
- Typecheck: `submission/video/`: exit 0
- Render: `pnpm --filter @ghostel/video render:demo` → `submission/ghostel-demo.mp4` (52 MB, 2:28, 1920×1080, 30 fps, H.264+AAC, −16.7 LUFS integrated), render log exit 0
- Stills: 14 review frames extracted, all chapters checked
- Subtitles: 65 cues in `submission/ghostel-demo.en.srt` match the burned-in subs
