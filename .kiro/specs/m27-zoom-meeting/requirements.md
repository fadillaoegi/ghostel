# Requirements — Milestone 27: a full-screen, Zoom-style meeting with its own chat

Written before the code, on 2026-11-25.

Owner request (2026-11-25, Indonesian; the screenshot reached Kiro only as a generic PNG icon): in meeting mode, make the view full screen, "really like Zoom", with the meeting chat inside the meeting screen. It should look identical to Zoom, so Zoom users are not surprised.

## Today
- The meeting is a rounded panel to the right of the lobby chat, in Ghostel's purple. Tiles are 4:3 with the costume badge, and a centred row of buttons sits at the bottom.
- There is no chat of its own. The only chat is the floor's or room's chat in the lobby panel, which everyone on that floor or in that room receives.

## What
1. **Full screen.** While seated, the meeting covers the whole window in Zoom's dark grey, above the 3D view and the hotel HUD. "Show the hotel" folds it into a small bar, as before, and "Show meeting" brings it back.
2. **Zoom layout:**
   - **Top bar:** the meeting name, the number of participants, and how many are connected.
   - **Gallery view:** equal 16:9 tiles that fill the space (1, 2, 4, 6 or 9 per screen). The name sits bottom left on a dark label, with a red muted-mic icon when muted. The active speaker gets a green border. The camera is cropped to fill; without a camera, the costume badge sits on black.
   - **Screen share or slides:** the shared content fills the main area, and the participants are a strip of small tiles above it, like Zoom's filmstrip.
   - **Bottom toolbar**, with icons above labels:
     - Left: **Mute / Unmute** and **Start Video / Stop Video**.
     - Centre: **Participants** (with a count), **Chat** (with an unread badge), **Share Screen** or **Present** (Ghostel's present controls), and **Hotel** (fold).
     - Right: a red **Leave** button. Leaving stands the guest up.
   - **Right sidebar** for Chat or Participants, opened from the toolbar and closed with ✕. On phones it covers the meeting as a full sheet.
3. **Meeting chat (Zoom's default behaviour):**
   - Only the people in this call receive it: the guests seated at the table, or at the room's long table.
   - It is not shown as 3D speech bubbles, and nobody standing on the floor or in the room receives it.
   - Like Zoom's default, you see the messages sent while you are in the meeting. Leaving the call empties it, and nothing is kept on the server.
   - The same text rules and rate limit as the floor chat.
   - "To: Everyone" above the input, as in Zoom. Enter sends, and Escape leaves the field without standing up.
4. **No surprises from the hotel underneath:**
   - While the meeting is full screen, the lobby chat panel is hidden, and Enter no longer jumps into it.
   - Typing in the meeting chat never walks the avatar or stands the guest up.

## Security
- `call_chat` from a guest who is not in a call gets a notice and is not counted as invalid (a click can race standing up). Text is validated with the shared chat rules and goes through the same per-guest rate limit as the floor chat.
- The server sends meeting chat only to the members of the sender's call (`security.md`).

## Done when
- A server integration test: two guests at one table chat, a guest at another table and a standing guest receive nothing, a message from a guest who is not seated is refused, and the rate limit applies.
- E2E:
  - The existing call and presentation specs pass with the new labels.
  - A new test: two seated guests use the meeting chat and see each other's messages; a standing guest on the same floor sees none of it; Escape in the field keeps the guest seated; the meeting fills the window.
- Screenshots of the gallery view, the chat sidebar and the phone layout, looked at.
- Typecheck, unit tests, build pass.
