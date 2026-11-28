# Specs

One folder per milestone, each with `requirements.md`, `design.md` and `tasks.md`. Written before the code unless the spec says otherwise at the top. Milestones 1–7 come from the original brief (`.kiro/steering/product.md`); M8 onwards were requested by the owner during development.

| Milestone | Folder | Status | Spec written |
| --- | --- | --- | --- |
| 1–2 Check-in, character creator, live lobby | `m1-check-in-and-lobby` | done | before code |
| 3 Lobby chat | `m3-lobby-chat` | done | before code |
| 4 Rooms with lock and password | `m4-rooms` | done | before code |
| 5 Voice in rooms | `m5-voice` | done, voice protocol later replaced by M12 | before code |
| 6 Pumpkin Trivia and the game system | `m6-pumpkin-trivia` | done | before code |
| 7 Atmosphere and NPC ghosts | `m7-atmosphere` | done | before code |
| 8 Floors, music, candy hunt | `m8-floors-and-music` | done, floors updated by M10 | before code |
| 9 Monsters, night city, room doors | `m9-monsters-city-doors` | done | before code |
| 10 Ghoul's Diner, rooftop on floor 5 | `m10-canteen-and-rooftop` | done | before code |
| 11 Phone gamepad, landscape, physical gamepads | `m11-mobile-gamepad` | done | right after code |
| 12 Seats, table calls, meeting view, room capacity | `m12-seats-and-meetings` | done | after code |
| 13 Camera | `m13-camera` | done | after code |
| 14 Presentations (screen share, PDF slides) | `m14-presentation` | done | after code |
| 15 Provable Kiro workflow (hooks, steering, specs, log) | `m15-kiro-workflow` | in progress (PostFileSave hook seen only indirectly, Devpost rules) | before code |
| 16 Haunted Mirror (camera, Frankenstein echo) and Night Desk terminal (Resurrection echo) | `m16-mirror-and-night-desk` | done | before code |
| 17 Ghostel Game Kit and Monster Pairs (Skeleton Crew echo; second game) | `m17-game-kit-monster-pairs` | done | before code |
| 18 Brighter lighting | `m18-brighter-lighting` | done | before code |
| 19 Smoother frame rate | `m19-smoother` | done | before code |
| 20 Room meetings at the long table (supersedes the M12/M14 room rule) | `m20-room-meetings-at-the-table` | done (no single full E2E pass yet, see its `tasks.md`) | before code |
| 21 Demo video intro and outro (Remotion) | `m21-video-intro-outro` | done (rendered; owner still has to confirm Remotion Free License eligibility) | before code |
| 22 TURN relay so calls connect across networks (bug report from the live site) | `m22-turn-relay` | done in the repo; the owner deploys coturn on the VPS | before code |
| 23 Chat shows 15 messages, infinite scroll, daily reset at 00:00 WIB | `m23-chat-paging-daily-reset` | done | before code |
| 24 Recover the 3D view after the WebGL context is lost (white screen on Android) | `m24-webgl-context-recovery` | done (not yet checked on a real Android device) | after reproducing, before the fix |
| 25 Share sound with a screen presentation (e.g. a video) | `m25-screen-share-audio` | done (not yet checked by ear in real browsers) | before code |
| 26 iPhone listeners hear the call (retry refused voice autoplay on the next tap) | `m26-iphone-voice-autoplay` | done (not yet checked on a real iPhone) | after a first attempt, see the spec |
| 27 Full-screen, Zoom-style meeting with its own chat | `m27-zoom-meeting` | done (not yet tried with real people) | before code |

Milestone 8 of the original brief ("a second game or proximity voice") is covered by M17's second game.
