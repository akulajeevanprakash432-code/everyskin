import React, { useState, useRef, useEffect } from 'react';
import { MessageCircle, Send, X } from 'lucide-react';

export default function ChatBot({ skinContext, suggestions }) {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([
    { role: 'ai', text: "Hey! I've just looked at your skin. What would you like to know?" }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef(null);

  useEffect(() => {
    if (open) bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, open]);

  const send = async (text) => {
    if (!text.trim()) return;
    const userMsg = { role: 'user', text };
    const history = [...messages, userMsg];
    setMessages(history);
    setInput('');
    setLoading(true);

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: history.map(m => ({ role: m.role === 'ai' ? 'assistant' : 'user', content: m.text })),
          skinContext
        })
      });
      const data = await res.json();
      setMessages(prev => [...prev, { role: 'ai', text: data.reply }]);
    } catch {
      setMessages(prev => [...prev, { role: 'ai', text: "Sorry, I couldn't reach the server. Try again!" }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {/* Floating bubble */}
      <button
        className="chat-bubble-btn"
        onClick={() => setOpen(v => !v)}
        aria-label="Open skin advisor chat"
        style={{ bottom: open ? '58dvh' : '1.5rem' }}
      >
        {open ? <X size={22} /> : <MessageCircle size={22} />}
      </button>

      {/* Overlay */}
      {open && <div className="overlay" onClick={() => setOpen(false)} />}

      {/* Slide-up panel */}
      <div className={`chat-panel${open ? '' : ' hidden'}`} role="dialog" aria-label="Skin advisor chat">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <h3 style={{ fontFamily: 'var(--font-display)', color: 'var(--text-light)' }}>Ask your skin advisor</h3>
          <button onClick={() => setOpen(false)} style={{ color: 'var(--text-muted)' }}><X size={20} /></button>
        </div>

        {/* Suggested questions — only show if no real conversation yet */}
        {messages.length <= 1 && suggestions.length > 0 && (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
            {suggestions.map((q, i) => (
              <button
                key={i}
                onClick={() => send(q)}
                style={{
                  background: '#26211E', color: 'var(--text-light)',
                  border: '1px solid #3A342F', borderRadius: 50,
                  padding: '0.45rem 0.9rem', fontSize: '0.8rem',
                  fontFamily: 'var(--font-display)'
                }}
              >
                {q}
              </button>
            ))}
          </div>
        )}

        <div className="chat-messages">
          {messages.map((m, i) => (
            <div key={i} className={`chat-msg ${m.role}`}>
              {m.text}
            </div>
          ))}
          {loading && (
            <div className="chat-msg ai" style={{ opacity: 0.5 }}>Thinking…</div>
          )}
          <div ref={bottomRef} />
        </div>

        <div className="chat-input-row">
          <input
            className="chat-input"
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && send(input)}
            placeholder="Ask anything about your skin…"
            aria-label="Chat message"
          />
          <button className="chat-send-btn" onClick={() => send(input)} aria-label="Send">
            <Send size={18} />
          </button>
        </div>
      </div>
    </>
  );
}
