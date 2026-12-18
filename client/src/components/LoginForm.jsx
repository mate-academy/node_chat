import { useState } from 'react';

export function LoginForm({ onLogin, error }) {
  const [name, setName] = useState('');

  function handleSubmit(event) {
    event.preventDefault();

    const trimmed = name.trim();

    if (trimmed) {
      onLogin(trimmed);
    }
  }

  return (
    <form className="login card" onSubmit={handleSubmit}>
      <h1>Chat</h1>

      {error && <p className="error">{error}</p>}

      <label>
        Your name
        <input
          value={name}
          onChange={(event) => setName(event.target.value)}
          maxLength={30}
          autoFocus
        />
      </label>

      <button type="submit" disabled={!name.trim()}>
        Enter the chat
      </button>
    </form>
  );
}
