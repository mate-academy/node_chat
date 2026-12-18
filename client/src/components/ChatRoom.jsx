import { useEffect, useRef, useState } from 'react';

function formatTime(isoString) {
  return new Date(isoString).toLocaleString([], {
    day: '2-digit',
    month: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function ChatRoom({ room, messages, username, onSend, onLeave }) {
  const [text, setText] = useState('');
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  async function handleSubmit(event) {
    event.preventDefault();

    const trimmed = text.trim();

    if (trimmed && (await onSend(trimmed))) {
      setText('');
    }
  }

  return (
    <section className="chat">
      <header className="chat-header">
        <h2>{room.name}</h2>
        <button type="button" className="secondary" onClick={onLeave}>
          Leave
        </button>
      </header>

      <div className="messages">
        {messages.length === 0 && (
          <p className="muted">No messages yet. Say hi!</p>
        )}

        <ul>
          {messages.map((message) => (
            <li
              key={message.id}
              className={
                message.author === username ? 'message own' : 'message'
              }
            >
              <div className="meta">
                <b>{message.author}</b>
                <time dateTime={message.time}>{formatTime(message.time)}</time>
              </div>
              <p>{message.text}</p>
            </li>
          ))}
        </ul>

        <div ref={bottomRef} />
      </div>

      <form className="send" onSubmit={handleSubmit}>
        <input
          placeholder="Write a message…"
          value={text}
          onChange={(event) => setText(event.target.value)}
          maxLength={1000}
          autoFocus
        />
        <button type="submit" disabled={!text.trim()}>
          Send
        </button>
      </form>
    </section>
  );
}
