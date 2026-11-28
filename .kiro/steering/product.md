# Product: Ghostel

Ghostel is a virtual, low-poly 3D haunted hotel. Tagline (working): "Check in. Hang out. Play till dawn."

## Competition
- Kiroween 2026 on Devpost. Target category: Costume Contest (striking, memorable UI). Fallback: Frankenstein.
- Official deadline recorded on 2026-11-05: 2026-12-04 14:00 PT (2026-12-05 05:00 WIB). Personal target: 2026-12-03 21:00 WIB.
- Submission requirements recorded on 2026-11-05 (re-check the official rules before submitting): meaningful Kiro usage, `.kiro` folder at repo root, working app URL, public GitHub repo with an open source license, YouTube demo video under 3 minutes.
- Seen on 2026-11-10 in search snippets of the official Devpost page (the page itself returns 403 to Kiro): entrants "pick a category" (one per entry), and only new projects built during the submission period (2026-10-30 to 2026-12-04) are eligible. Ghostel started 2026-11-07. Public repo: https://github.com/fadillaoegi/ghostel (MIT, pushed by the owner on 2026-11-09).
- Full rules summary read on 2026-11-10 from the AWS Japan blog post about Kiroween 2026 (it summarises the official pages as of 2026-10-31): dates, eligibility, what to submit, prizes and the five 20% judging criteria (Potential Impact, Technological Implementation, Design, Innovation/Idea, Presentation). Details and open owner checks (Indonesia eligibility, free Kiro credits by 2026-12-01 12:00 PT) are in `submission.md`.
- Category plan (owner, 2026-11-10): submit to Costume Contest only. Ghostel also contains features that echo other categories (M16: Frankenstein and Resurrection; M17: Skeleton Crew, the Ghostel Game Kit proven by a second game). The write-up mentions them under "Also inside the hotel" and never claims to be entered in those categories.

## Product decisions (confirmed)
- No login. Users are guests identified by an HttpOnly cookie. Identity is the guest ID, never the display name. Names can change at any time.
- Characters are visible to other guests in realtime while walking through the building.
- Communication: text chat, voice, camera and screen share. Camera, microphone and screen share are always off until the user turns them on (decided by the owner on 2026-11-08; before that the rule was "no video"). Media is peer-to-peer WebRTC (mesh), so calls stay small: tables seat 2 or 4, rooms hold 2–8 guests. Larger video calls would need an SFU such as LiveKit Cloud (needs an account; not planned yet).
- Chat panel (owner, 2026-11-16, M23): it shows the newest 15 messages, and older ones load by scrolling up (infinite scroll). Every channel's chat is emptied every day at 00:00 WIB (UTC+7). Chat is kept in server memory only.
- Seats (2026-11-08): every floor has tables for 2 and 4, the canteen has many, and every room has one long table with as many seats as the room's capacity. Sitting at a floor table joins that table's call and opens a Zoom-like meeting view. A room's meeting is its long table (M20, 2026-11-12, replaces the M12 rule "everyone in the room shares one call"): sitting there joins the room's call and opens the meeting view, standing up leaves it.
- Presentations (2026-11-08, updated 2026-11-12 by M20): anyone seated at a room's long table can ask to present; the room owner (seated) approves or refuses and can stop a presentation at any time. Standing guests cannot present and do not see the presentation. One presenter at a time, by screen share (desktop browsers only) or by PDF slides. A screen share can include the tab's or system's sound (M25, owner 2026-11-18), for example a video. Each viewer has their own volume for it.
- Floors (2026-11-08): 1 Grand Lobby, 2 Hall of Portraits, 3 Moonlit Greenhouse, 4 Ghoul's Diner (canteen, order a snack at the counter), 5 Rooftop Graveyard with the night city below. Room doors stay on floors 1–3.
- Phones (2026-11-08): touch screens get an on-screen gamepad (analog stick on the left, context action buttons on the right) in portrait and landscape. Physical gamepads are supported through the Gamepad API.
- Haunted Mirror and Night Desk (2026-11-10): the Mirror of Costumes on floor 2 can show the guest's own camera as a ghostly reflection (local only, started by a click), and the lobby has a 1987 green-screen terminal with an original text adventure. Both run in the browser only.
- Visual style: low-poly 3D.
- Built fresh with Kiro. Do not copy code from the old Ghost Turtle Kit project.
- Stack: option A, full TypeScript pnpm monorepo (confirmed 2026-11-07, see `architecture.md`).
- First game: Pumpkin Trivia (Halloween quiz, playable against a bot). Confirmed by the owner on 2026-11-07 ("sesuai kamu rekomendasikan").
- Second game (2026-11-10, owner chose idea "A"): Monster Pairs, a turn-based memory game on the same `GameEngine` kit, presented as the Ghostel Game Kit. House room 1B runs it.
- Rooms are separate 3D scenes reached through the lobby's room doors, not areas inside the lobby. Confirmed 2026-11-07. Each room is its own realtime channel.
- Hosting (tentative, to be verified before deploy): single Node service on Render Free serving web + API + WebSocket, PostgreSQL on Neon Free. Risk: Render Free spins down after 15 minutes without inbound HTTP or WebSocket traffic and cold starts take roughly a minute. Mitigation: "waking the ghosts" loading screen plus a scheduled ping during judging.

## Milestones (each must be demoable before moving on)
1. Low-poly character creation and guest name.
2. Explorable building with other characters visible in realtime.
3. Chat in the central hall.
4. Create rooms, lock them, set a password (checked on the server).
5. Voice inside rooms.
6. One polished shared game, with a system that allows more games.
7. Decorations, atmosphere, effects and NPC ghosts so the building never feels empty for a solo judge.
8. If time allows: a second game or proximity voice. (Second game: Monster Pairs, M17.)

Owner-requested milestones added later (specs in `.kiro/specs/`): M8 floors and music, M9 room doors, night city and monster variety, M10 Ghoul's Diner and the rooftop on floor 5, M11 phone gamepad and landscape, M12 seats, table calls and the meeting view, M13 camera, M14 presentations (screen share and PDF slides), M15 provable Kiro workflow, M16 Haunted Mirror (Frankenstein echo) and Night Desk terminal (Resurrection echo), M17 Ghostel Game Kit and Monster Pairs (Skeleton Crew echo), M18 brighter lighting, M19 smoother frame rate, M20 room meetings at the long table, M21 demo video intro and outro (Remotion, `submission/`).

## Meeting view (owner, 2026-11-25, M27)
- While seated, the meeting is full screen and looks and behaves like Zoom, so Zoom users are not surprised:
  - a gallery of 16:9 tiles with an active-speaker border, and a filmstrip above a shared screen
  - a bottom toolbar: Mute, Start Video, Participants, Chat, Share or Present, Hotel, and a red Leave (= stand up)
  - a right sidebar for Chat or Participants
- "Hotel" folds the meeting to show the 3D hotel.
- The meeting has its own chat, seen only by the people in that call. As in Zoom's default, you see the messages sent while you are in the meeting; nothing is kept after you leave.
