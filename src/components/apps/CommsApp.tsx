import { useEffect, useMemo, useRef, useState } from 'react';
import { Lock, MessageSquare, Send } from 'lucide-react';
import { useGame } from '../../game/state';
import { visibleThreads } from '../../data/comms';

export default function CommsApp() {
  const { state, markMessagesSeen, pushToast } = useGame();
  const [activeId, setActiveId] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  const threads = useMemo(() => (state ? visibleThreads(state) : []), [state]);
  const seen = state?.seenMessages ?? [];

  const activeThread = threads.find((t) => t.thread.id === activeId) ?? threads[0] ?? null;

  useEffect(() => {
    if (!activeThread) return;
    setActiveId(activeThread.thread.id);
    const unread = activeThread.messages.filter((m) => !seen.includes(m.id)).map((m) => m.id);
    if (unread.length > 0) markMessagesSeen(unread);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeThread?.thread.id, activeThread?.messages.length]);

  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  }, [activeThread?.thread.id, activeThread?.messages.length]);

  return (
    <div className="comms-layout">
      <aside className="comms-list">
        <div className="comms-list-head">CHANNELS · {threads.length}</div>
        {threads.map(({ thread, messages }) => {
          const unread = messages.some((m) => !seen.includes(m.id));
          const last = messages[messages.length - 1];
          return (
            <button
              key={thread.id}
              className={`comms-item ${activeThread?.thread.id === thread.id ? 'comms-item-active' : ''}`}
              onClick={() => setActiveId(thread.id)}
            >
              <span className="comms-avatar" style={{ background: thread.accent }}>
                {thread.id === 'phantom' ? '?' : thread.title.slice(0, 1)}
              </span>
              <span className="comms-item-main">
                <span className="comms-item-top">
                  <strong>{thread.title}</strong>
                  {unread && <i className="unread-dot" />}
                </span>
                <span className="comms-item-sub">{thread.subtitle}</span>
                <span className="comms-item-preview">{last?.body.slice(0, 56)}…</span>
              </span>
            </button>
          );
        })}
      </aside>

      <section className="comms-thread">
        {activeThread ? (
          <>
            <header className="comms-head" style={{ borderColor: `${activeThread.thread.accent}33` }}>
              <span className="comms-avatar comms-avatar-lg" style={{ background: activeThread.thread.accent }}>
                {activeThread.thread.id === 'phantom' ? '?' : activeThread.thread.title.slice(0, 1)}
              </span>
              <div>
                <div className="comms-head-title">{activeThread.thread.title}</div>
                <div className="comms-head-sub">{activeThread.thread.subtitle}</div>
              </div>
              {activeThread.thread.id === 'phantom' && (
                <span className="pill pill-red" style={{ marginLeft: 'auto' }}>
                  <Lock size={11} /> UNVERIFIED ORIGIN
                </span>
              )}
            </header>
            <div className="comms-messages" ref={scrollRef}>
              {activeThread.messages.map((m) => (
                <div
                  key={m.id}
                  className={`comms-msg ${activeThread.thread.id === 'phantom' ? 'comms-msg-phantom' : ''}`}
                >
                  <div className="comms-msg-top">
                    <span className="comms-sender" style={{ color: activeThread.thread.accent }}>
                      {m.sender}
                    </span>
                    {m.role && <span className="comms-role">{m.role}</span>}
                    <span className="comms-ts mono">{m.ts}</span>
                  </div>
                  <p className="comms-body">{m.body}</p>
                </div>
              ))}
            </div>
            <div className="comms-compose">
              <input
                className="comms-input"
                placeholder="Replies are disabled in this simulation."
                disabled
                aria-label="Reply (disabled)"
              />
              <button className="btn btn-ghost btn-sm" disabled onClick={() => pushToast('Replies are disabled', 'info')}>
                <Send size={14} /> Send
              </button>
            </div>
          </>
        ) : (
          <div className="detail-empty">
            <MessageSquare size={22} />
            <h4>No channels yet</h4>
            <p>Client channels appear as you open cases and close investigations.</p>
          </div>
        )}
      </section>
    </div>
  );
}
