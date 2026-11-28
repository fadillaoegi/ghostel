# Design — M27

## Protocol (`packages/shared/src/protocol.ts`)
- Client: `{ t: "call_chat", text: string(max 1000) }`. The real limit is `validateChat`, as for `chat`.
- Server: `{ t: "call_chat", msg: ChatMessage }`, sent to the members of the sender's call only.

## Server (`hub.ts`)
- `onCallChat(conn, raw)`:
  - `conn.callKey` must be set; otherwise the guest gets the notice "Sit at a table to use the meeting chat." (not counted as invalid).
  - The text goes through `validateChat` (invalid: error plus `rejectInvalid`, as for chat), then `takeChatToken(conn.guestId)`, the shared per-guest bucket.
  - The message gets an id from `chatSeq` and goes to `callMembers(conn.callKey)`.
- No history is kept (Zoom's default: you see messages from while you are in the call).

## Web
- `PresenceClient`:
  - `callChat: ChatLine[]` in the snapshot. `sendCallChat(text)`.
  - `call_chat` messages are appended (at most 200 lines).
  - The list empties when the call ends (`call: null`), when the call's table changes, and on every `welcome` (scene change or reconnect).
- `MeetingView.tsx`, rewritten in a Zoom style:
  - `<section class="zm" data-testid="meeting">` with a top bar (`zm-top`), a main area (`zm-main`: gallery or stage plus filmstrip), an optional sidebar (`zm-side`: `MeetingChat` or `Participants`) and the toolbar (`zm-bar`).
  - The fold state is lifted to `Lobby` (`folded` / `onFold`) so Lobby can hide the lobby chat while the meeting is full screen.
  - Test ids and labels kept: `meeting`, `meeting-tile` (with `data-cam`, `data-voice`), `meeting-count`, `voice-status`, "Mute" / "Unmute", "Show the hotel" / "Show meeting", the class `meeting--folded`.
  - Labels changed to Zoom's: "Start Video" / "Stop Video" (was "Turn camera on" / "off"), and "Leave" (was "Stand up").
  - New: "Participants", "Chat" (`data-testid="meeting-chat-toggle"`), `meeting-chat`, `meeting-chat-log`, and the field "Type message here…".
  - The gallery grid uses `data-count`: 1 → 1×1, 2 → 2×1, 3–4 → 2×2, 5–6 → 3×2, 7–9 → 3×3. Tiles are 16:9 and sized to fit the area (CSS `aspect-ratio`, `max-height` per row).
  - The unread badge counts messages from others that arrived while the chat sidebar was closed.
- Phones (`max-width: 820px` or short landscape): the toolbar shows icons with small labels and scrolls sideways if needed, and the sidebar becomes a full-screen sheet over the meeting.
- Palette (Zoom dark): background `#1a1a1a`, surfaces `#242424` / `#2d2d2d`, text `#fff`, muted `#a6a6a6`, Leave red `#e5383b`, share green `#23d959`, speaker border `#23d959`, focus blue `#0e72ed`.
