import { CHAT_MAX, COLORS, validateChat, type CallMember, type Look } from "@ghostel/shared";
import { useEffect, useRef, useState, useSyncExternalStore, type FormEvent, type ReactNode } from "react";
import type { CallClient, CallSnapshot } from "../net/call";
import type { ChatLine, PlayerView } from "../net/presence";

export function useCall(call: CallClient): CallSnapshot {
  return useSyncExternalStore(call.subscribe, call.getSnapshot);
}

/** A <video> bound to a MediaStream. Our own camera is mirrored, like a mirror. */
export function StreamVideo({ stream, mirror = false, label, fit = "cover" }: { stream: MediaStream; mirror?: boolean; label: string; fit?: "cover" | "contain" }) {
  const ref = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    v.srcObject = stream;
    void v.play().catch(() => undefined);
    return () => {
      v.srcObject = null;
    };
  }, [stream]);
  return <video ref={ref} className={mirror ? "tile-video tile-video--mirror" : "tile-video"} style={{ objectFit: fit }} autoPlay playsInline muted aria-label={label} />;
}

const HEAD_EMOJI: Record<string, string> = {
  round: "🙂",
  pumpkin: "🎃",
  skull: "💀",
  cat: "🐱",
  vampire: "🧛",
  werewolf: "🐺",
  frankenstein: "🧟‍♂️",
  zombie: "🧟",
  alien: "👽",
};

function AvatarBadge({ look, name, small = false }: { look: Look | undefined; name: string; small?: boolean }) {
  const body = look ? COLORS[look.body] : "#6c757d";
  const accent = look ? COLORS[look.accent] : "#2b2d42";
  return (
    <div className={small ? "tile-avatar tile-avatar--small" : "tile-avatar"} style={{ background: `radial-gradient(circle at 35% 30%, ${body}, ${accent})` }} aria-hidden>
      <span className="tile-avatar-face">{look ? (HEAD_EMOJI[look.head] ?? "👻") : name.slice(0, 1)}</span>
    </div>
  );
}

export type VoiceMark = "on" | "muted" | "speaking";

export function voiceMarkOf(member: CallMember, speaking: boolean): VoiceMark {
  if (!member.mic) return "muted";
  return speaking ? "speaking" : "on";
}

/** Zoom's muted microphone: a mic with a red slash. */
function MicIcon({ on }: { on: boolean }) {
  return on ? (
    <span className="zm-mic" aria-label="microphone on">
      🎙️
    </span>
  ) : (
    <span className="zm-mic zm-mic--off" aria-label="muted">
      🎙️
    </span>
  );
}

function Tile({ member, self, state, look }: { member: CallMember; self: boolean; state: CallSnapshot; look: Look | undefined }) {
  const speaking = state.speaking.has(self ? "self" : member.id);
  const cam = self ? state.localCam : (state.remote.get(member.id)?.cam ?? null);
  return (
    <li
      className={speaking && member.mic ? "meeting-tile meeting-tile--speaking" : "meeting-tile"}
      data-testid="meeting-tile"
      data-member={member.name}
      data-cam={cam ? "on" : "off"}
      data-voice={voiceMarkOf(member, speaking)}
    >
      {cam ? <StreamVideo stream={cam} mirror={self} label={`${member.name}'s camera`} /> : <AvatarBadge look={look} name={member.name} />}
      <span className="tile-name">
        <MicIcon on={member.mic} /> {member.name}
        {self && " (you)"}
      </span>
    </li>
  );
}

/** Zoom's left toolbar group: Mute / Unmute and Start / Stop Video. */
export function CallControls({ call, state }: { call: CallClient; state: CallSnapshot }) {
  const micLabel = state.starting === "mic" ? "Starting microphone…" : state.mic ? "Mute" : "Unmute";
  const camLabel = state.starting === "cam" ? "Starting camera…" : state.cam ? "Stop Video" : "Start Video";
  return (
    <>
      <button
        type="button"
        className={state.mic ? "btn btn--ghost call-btn" : "btn btn--ghost call-btn call-btn--off"}
        aria-label={micLabel}
        aria-pressed={state.mic}
        disabled={state.starting === "mic"}
        onClick={() => void call.toggleMic()}
      >
        <span className="call-icon">
          <MicIcon on={state.mic} />
        </span>
        <span className="btn-label">{state.mic ? "Mute" : "Unmute"}</span>
      </button>
      <button
        type="button"
        className={state.cam ? "btn btn--ghost call-btn" : "btn btn--ghost call-btn call-btn--off"}
        aria-label={camLabel}
        aria-pressed={state.cam}
        disabled={state.starting === "cam"}
        onClick={() => void call.toggleCam()}
      >
        <span className={state.cam ? "call-icon" : "call-icon call-icon--slash"}>📹</span>
        <span className="btn-label">{state.cam ? "Stop Video" : "Start Video"}</span>
      </button>
    </>
  );
}

const time = (at: number) => new Date(at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

/** Zoom's chat sidebar. Only the people in this call see it; it starts empty when you join. */
function MeetingChat({
  lines,
  selfId,
  notice,
  onSend,
  onClose,
}: {
  lines: readonly ChatLine[];
  selfId: string | null;
  notice: string | null;
  onSend: (text: string) => boolean;
  onClose: () => void;
}) {
  const [draft, setDraft] = useState("");
  const [error, setError] = useState<string | null>(null);
  const log = useRef<HTMLOListElement>(null);
  const input = useRef<HTMLInputElement>(null);
  useEffect(() => {
    input.current?.focus();
  }, []);
  useEffect(() => {
    const el = log.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [lines.length]);
  const submit = (e: FormEvent) => {
    e.preventDefault();
    const check = validateChat(draft);
    if (!check.ok) return setError(check.message);
    if (!onSend(check.value)) return setError("Not connected yet. Try again in a moment.");
    setError(null);
    setDraft("");
  };
  const shown = error ?? notice;
  return (
    <section className="zm-panel" aria-label="Meeting chat" data-testid="meeting-chat">
      <header className="zm-panel-head">
        <strong>Meeting chat</strong>
        <button type="button" className="zm-close" aria-label="Close chat" onClick={onClose}>
          ✕
        </button>
      </header>
      <ol className="zm-chat-log" ref={log} role="log" aria-live="polite" data-testid="meeting-chat-log">
        {lines.length === 0 && <li className="zm-chat-empty">Messages here are only seen by the people in this meeting.</li>}
        {lines.map((line) =>
          line.kind === "chat" ? (
            <li key={line.id} className={line.msg.from === selfId ? "zm-msg zm-msg--self" : "zm-msg"}>
              <div className="zm-msg-head">
                <span className="zm-msg-from">
                  {line.msg.from === selfId ? "Me" : line.msg.name} <span className="zm-msg-to">to Everyone</span>
                </span>
                <time dateTime={new Date(line.msg.at).toISOString()}>{time(line.msg.at)}</time>
              </div>
              <p className="zm-msg-text">{line.msg.text}</p>
            </li>
          ) : null,
        )}
      </ol>
      {shown && (
        <p className="zm-chat-error" role="alert">
          {shown}
        </p>
      )}
      <form className="zm-chat-form" onSubmit={submit}>
        <span className="zm-to">
          To: <b>Everyone</b>
        </span>
        <div className="zm-chat-row">
          <input
            ref={input}
            value={draft}
            maxLength={CHAT_MAX + 50}
            autoComplete="off"
            enterKeyHint="send"
            aria-label="Meeting message"
            placeholder="Type message here…"
            onChange={(e) => {
              setDraft(e.target.value);
              if (error) setError(null);
            }}
            onKeyDown={(e) => {
              if (e.key === "Escape") {
                e.stopPropagation();
                e.currentTarget.blur();
              }
            }}
          />
          <button type="submit" className="zm-send" aria-label="Send meeting message" disabled={draft.trim() === ""}>
            ➤
          </button>
        </div>
      </form>
    </section>
  );
}

/** Zoom's participants sidebar. */
function Participants({ members, selfId, state, lookOf, onClose }: { members: readonly CallMember[]; selfId: string | null; state: CallSnapshot; lookOf: (id: string) => Look | undefined; onClose: () => void }) {
  return (
    <section className="zm-panel" aria-label="Participants" data-testid="meeting-participants">
      <header className="zm-panel-head">
        <strong>Participants ({members.length})</strong>
        <button type="button" className="zm-close" aria-label="Close participants" onClick={onClose}>
          ✕
        </button>
      </header>
      <ul className="zm-people">
        {members.map((m) => {
          const self = m.id === selfId;
          const cam = self ? state.cam : (state.remote.get(m.id)?.cam ?? null) !== null;
          return (
            <li key={m.id} className="zm-person">
              <AvatarBadge look={lookOf(m.id)} name={m.name} small />
              <span className="zm-person-name">
                {m.name}
                {self && " (me)"}
              </span>
              <MicIcon on={m.mic} />
              <span className={cam ? "zm-person-cam" : "zm-person-cam zm-person-cam--off"} aria-label={cam ? "video on" : "video off"}>
                📹
              </span>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

/**
 * M27: the full-screen meeting shown while seated, laid out like Zoom so Zoom users feel at home: a gallery of
 * 16:9 tiles (or a shared screen with a filmstrip), a bottom toolbar and a sidebar for chat and participants.
 * "Hotel" folds it into a small bar to see the 3D hotel.
 */
export function MeetingView({
  call,
  state,
  players,
  selfId,
  title,
  onStand,
  stage,
  extraControls,
  folded,
  onFold,
  chat,
  chatNotice,
  onSendChat,
}: {
  call: CallClient;
  state: CallSnapshot;
  players: readonly PlayerView[];
  selfId: string | null;
  title: string;
  onStand: () => void;
  /** Presentation (screen or slides): it fills the main area, with the tiles as a strip above. */
  stage?: ReactNode;
  extraControls?: ReactNode;
  folded: boolean;
  onFold: (folded: boolean) => void;
  /** The meeting chat (this call only). */
  chat: readonly ChatLine[];
  chatNotice: string | null;
  onSendChat: (text: string) => boolean;
}) {
  const [side, setSide] = useState<"chat" | "people" | null>(null);
  const members = state.call?.members ?? [];
  const lookOf = (id: string) => players.find((p) => p.id === id)?.look;

  // Unread: messages from others that arrived while the chat sidebar was closed.
  const [seen, setSeen] = useState(0);
  const chatOpen = side === "chat" && !folded;
  useEffect(() => {
    if (chatOpen || chat.length < seen) setSeen(chat.length);
  }, [chatOpen, chat.length, seen]);
  const unread = chatOpen ? 0 : chat.slice(seen).filter((l) => l.kind === "chat" && l.msg.from !== selfId).length;
  const toggle = (which: "chat" | "people") => setSide((s) => (s === which ? null : which));

  const tiles = members.map((m) => <Tile key={m.id} member={m} self={m.id === selfId} state={state} look={lookOf(m.id)} />);
  const leave = (
    <button type="button" className="btn call-btn zm-leave" aria-label="Leave" onClick={onStand}>
      Leave
    </button>
  );

  if (folded) {
    return (
      <section className="meeting meeting--folded zm zm--folded" data-testid="meeting" aria-label="Meeting">
        <span className="zm-title">{title}</span>
        <span className="zm-pill" data-testid="meeting-count">
          {members.length} {members.length === 1 ? "person" : "people"}
        </span>
        {/* The stage stays mounted as a thumbnail so the room's TV keeps showing it. */}
        {stage && <div className="meeting-stage meeting-stage--mini">{stage}</div>}
        <div className="zm-folded-actions meeting-bar">
          <CallControls call={call} state={state} />
          <button type="button" className="btn btn--ghost call-btn" onClick={() => onFold(false)} aria-label="Show meeting">
            <span className="call-icon">🔲</span>
            <span className="btn-label">Meeting{unread > 0 && <span className="badge">{unread}</span>}</span>
          </button>
          {leave}
        </div>
      </section>
    );
  }

  return (
    <section className="meeting zm" data-testid="meeting" aria-label="Meeting">
      <header className="zm-top">
        <span className="zm-title">{title}</span>
        <span className="zm-pill" data-testid="meeting-count">
          {members.length} {members.length === 1 ? "person" : "people"}
        </span>
        <span className={state.speaking.has("self") ? "zm-status zm-status--live" : "zm-status"} data-testid="voice-status">
          {state.mic ? "🎙️" : "🔇"} {state.connected} connected
        </span>
        {/* Phones: Leave sits top right, like Zoom's mobile app (the toolbar one is hidden there). */}
        <button type="button" className="btn call-btn zm-leave zm-leave--top" aria-label="Leave" onClick={onStand}>
          Leave
        </button>
      </header>
      <div className="zm-body">
        <div className={stage ? "zm-main zm-main--share" : "zm-main"}>
          {stage ? (
            <>
              <ul className="zm-strip meeting-grid meeting-grid--strip">{tiles}</ul>
              <div className="zm-stage meeting-stage">{stage}</div>
            </>
          ) : (
            <ul className="zm-gallery meeting-grid" data-count={Math.min(members.length, 9)}>
              {tiles}
            </ul>
          )}
        </div>
        {side === "chat" && <MeetingChat lines={chat} selfId={selfId} notice={chatNotice} onSend={onSendChat} onClose={() => setSide(null)} />}
        {side === "people" && <Participants members={members} selfId={selfId} state={state} lookOf={lookOf} onClose={() => setSide(null)} />}
      </div>
      {state.error && (
        <p className="meeting-error zm-error" role="alert" onClick={() => call.clearError()}>
          {state.error}
        </p>
      )}
      <footer className="zm-bar meeting-bar">
        <div className="zm-group">
          <CallControls call={call} state={state} />
        </div>
        <div className="zm-group zm-group--center">
          <button type="button" className={side === "people" ? "btn btn--ghost call-btn call-btn--active" : "btn btn--ghost call-btn"} aria-label="Participants" aria-pressed={side === "people"} onClick={() => toggle("people")}>
            <span className="call-icon">
              👥<span className="zm-count">{members.length}</span>
            </span>
            <span className="btn-label">Participants</span>
          </button>
          <button
            type="button"
            className={side === "chat" ? "btn btn--ghost call-btn call-btn--active" : "btn btn--ghost call-btn"}
            aria-label={unread ? `Chat, ${unread} unread` : "Chat"}
            aria-pressed={side === "chat"}
            data-testid="meeting-chat-toggle"
            onClick={() => toggle("chat")}
          >
            <span className="call-icon">
              💬
              {unread > 0 && (
                <span className="badge" data-testid="meeting-chat-unread">
                  {unread}
                </span>
              )}
            </span>
            <span className="btn-label">Chat</span>
          </button>
          {extraControls}
          <button type="button" className="btn btn--ghost call-btn" onClick={() => onFold(true)} aria-label="Show the hotel">
            <span className="call-icon">🏨</span>
            <span className="btn-label">Hotel</span>
          </button>
        </div>
        <div className="zm-group zm-group--end">{leave}</div>
      </footer>
    </section>
  );
}
