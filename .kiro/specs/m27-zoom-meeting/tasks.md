# Tasks — M27

- [x] 1. Steering: `product.md` (Zoom-style full-screen meeting, meeting chat), `security.md` (meeting chat only to call members)
- [x] 2. Shared protocol and server `call_chat`; integration test
- [x] 3. Client: meeting chat state; the Zoom-style `MeetingView`, CSS, Lobby integration
- [x] 4. E2E: update the call and presentation specs to the new labels; new meeting chat test with screenshots
- [x] 5. Typecheck, tests, build; evidence; docs
- [ ] 6. Owner: try it with real people (desktop and phone), and say if anything still feels "not Zoom"

## Results (2026-11-28)
- `apps/server/test/calls.test.ts`, "meeting chat reaches only the call's members and is checked like chat (M27)": pass. It covers:
  - the call members and the sender's echo receive the message
  - a standing guest and a guest at another table get nothing
  - a guest who is not seated gets a notice and nothing is delivered
  - empty text is invalid, and the rate limit applies
- `docs/evidence/checks-m27.txt`:
  - typecheck exit 0
  - unit tests 138 + 12
  - integration tests **104** (was 103)
  - build exit 0
- `docs/evidence/test-e2e-m27.txt`, every run kept:
  - **Run 1:** the new desktop test got through every assertion (trace), then hit the 90 s limit while closing three contexts. It is now `test.slow()`.
  - **Run 2:** the screen share test timed out taking a screenshot while the load rose to 54. Because the full-screen meeting covers the hotel, the 3D scene now stops rendering while it is open (`frameloop="never"`). That is also a saving on phones.
  - **Run 3:** `voice`, `present` and `mobile` specs: **9 of 9** pass.
  - **Run 4:** after moving Leave to the top bar on phones and scaling the costume badge with its tile, 5 of 6. The Diner table test lost the chair prompt while walking, before any meeting existed.
  - **Re-run of the Diner test** (`--repeat-each=3`): 2 of 3. The same walking-to-the-chair failure appeared in M26 too. It is not caused by the meeting view, but it is a known flaky test.
- Screenshots, looked at:
  - `desktop-meeting-zoom-chat.png`: gallery and chat sidebar
  - `desktop-present-meeting-camera.png`: filmstrip above a shared screen, with the sound control
  - `phone-meeting-zoom.png`: Leave top right
  - `phone-meeting-zoom-chat.png`
  - `desktop-meeting-table.png`

## Changes found while building
- Zoom's labels replace Ghostel's: "Start Video" / "Stop Video" (was "Turn camera on" / "off"), and "Leave" (was "Stand up"). The tests were updated.
- Tiles are 16:9, as in Zoom (was 4:3). The camera fills them by cropping, as in Zoom. `present.spec` now checks 16:9.
- On phones, Zoom's red Leave moved to the top right, and the toolbar keeps Unmute, Start Video, Participants, Chat, (Present) and Hotel.
- The meeting chat keeps no history (Zoom's default). Leaving and sitting down again starts it empty.

## Not verified
- Real people, real phones. Kiro looked at screenshots from headless Chromium only.
- The full E2E suite after M27 (only the call, presentation and phone specs ran).
