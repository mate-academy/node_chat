import { useEffect, useState } from 'react';
import { socket, request } from './socket';
import { LoginForm } from './components/LoginForm';
import { RoomList } from './components/RoomList';
import { ChatRoom } from './components/ChatRoom';

const USERNAME_KEY = 'chat-username';

export function App() {
  const [username, setUsername] = useState(
    () => localStorage.getItem(USERNAME_KEY) || '',
  );
  const [isConnected, setIsConnected] = useState(socket.connected);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [rooms, setRooms] = useState([]);
  const [roomId, setRoomId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    function handleConnect() {
      setIsConnected(true);
    }

    function handleDisconnect() {
      setIsConnected(false);
    }

    function handleNewMessage(message) {
      setMessages((prev) => [...prev, message]);
    }

    function handleRoomDeleted(deletedId) {
      setRoomId((current) => (current === deletedId ? null : current));
    }

    socket.on('connect', handleConnect);
    socket.on('disconnect', handleDisconnect);
    socket.on('rooms:update', setRooms);
    socket.on('message:new', handleNewMessage);
    socket.on('room:deleted', handleRoomDeleted);

    // The socket may have connected before this effect subscribed,
    // so we sync the state and ask for the rooms explicitly
    setIsConnected(socket.connected);
    request('rooms:list').then((response) => {
      if (response.ok) {
        setRooms(response.rooms);
      }
    });

    return () => {
      socket.off('connect', handleConnect);
      socket.off('disconnect', handleDisconnect);
      socket.off('rooms:update', setRooms);
      socket.off('message:new', handleNewMessage);
      socket.off('room:deleted', handleRoomDeleted);
    };
  }, []);

  useEffect(() => {
    if (!username || !isConnected) {
      setIsLoggedIn(false);

      return undefined;
    }

    let isActual = true;

    request('user:login', { username }).then((response) => {
      if (!isActual) {
        return;
      }

      if (response.ok) {
        setIsLoggedIn(true);
      } else {
        localStorage.removeItem(USERNAME_KEY);
        setUsername('');
        setError(response.error);
      }
    });

    return () => {
      isActual = false;
    };
  }, [username, isConnected]);

  useEffect(() => {
    if (!isLoggedIn || !roomId) {
      setMessages([]);

      return undefined;
    }

    let isActual = true;

    request('room:join', { roomId }).then((response) => {
      if (!isActual) {
        return;
      }

      if (response.ok) {
        setMessages(response.messages);
      } else {
        setRoomId(null);
        setError(response.error);
      }
    });

    return () => {
      isActual = false;
    };
  }, [isLoggedIn, roomId]);

  function handleLogin(name) {
    localStorage.setItem(USERNAME_KEY, name);
    setUsername(name);
    setError('');
  }

  function handleLogout() {
    request('room:leave');
    localStorage.removeItem(USERNAME_KEY);
    setUsername('');
    setRoomId(null);
    setError('');
  }

  function handleJoin(id) {
    setError('');
    setRoomId(id);
  }

  function handleLeave() {
    request('room:leave');
    setRoomId(null);
  }

  async function runAction(event, data) {
    const response = await request(event, data);

    setError(response.ok ? '' : response.error);

    return response;
  }

  async function handleCreate(name) {
    const response = await runAction('room:create', { name });

    if (response.ok) {
      setRoomId(response.room.id);
    }

    return response.ok;
  }

  async function handleRename(id, name) {
    const response = await runAction('room:rename', { roomId: id, name });

    return response.ok;
  }

  async function handleDelete(id) {
    await runAction('room:delete', { roomId: id });
  }

  async function handleSend(text) {
    const response = await runAction('message:send', { text });

    return response.ok;
  }

  if (!username) {
    return <LoginForm onLogin={handleLogin} error={error} />;
  }

  const currentRoom = rooms.find((room) => room.id === roomId) || null;

  return (
    <div className="app">
      <header className="topbar">
        <span className="logo">Chat</span>
        {!isConnected && <span className="status">Reconnecting…</span>}
        <span className="user">
          Signed in as <b>{username}</b>
        </span>
        <button type="button" className="secondary" onClick={handleLogout}>
          Log out
        </button>
      </header>

      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}

      <main className="layout">
        <RoomList
          rooms={rooms}
          currentRoomId={roomId}
          onJoin={handleJoin}
          onCreate={handleCreate}
          onRename={handleRename}
          onDelete={handleDelete}
        />

        {currentRoom ? (
          <ChatRoom
            room={currentRoom}
            messages={messages}
            username={username}
            onSend={handleSend}
            onLeave={handleLeave}
          />
        ) : (
          <section className="chat empty">
            <p>Choose a room on the left or create a new one</p>
          </section>
        )}
      </main>
    </div>
  );
}
