// #region imports 
import { useState, useEffect } from 'react';
import './App.css'
import { MessageForm } from './MessageForm.jsx';
import { MessageList } from './MessageList.jsx';
import axios from 'axios';
// #endregion

const API = 'http://127.0.0.1:5001'

export function App() {
 const [username, setUsername] = useState(
    localStorage.getItem('username') || '',
  );
  const [nameInput, setNameInput] = useState('');
  const [roomId, setRoomId] = useState(1);
  const [rooms, setRooms] = useState([]);
  const [messages, setMessages] = useState([]);


    useEffect(() => {
    axios.get(`${API}/rooms`).then((res) => setRooms(res.data));
  }, []);

   useEffect(() => {
    let ignore = false;

    setMessages([]);

    axios.get(`${API}/messages`, { params: { roomId } }).then((res) => {
      if (!ignore) {
        setMessages(res.data);
      }
    });

     const es = new EventSource(`${API}/events?roomId=${roomId}`);

    es.addEventListener('message', (e) => {
      setMessages((prev) => [...prev, JSON.parse(e.data)]);
    });
    es.addEventListener('rooms', (e) => setRooms(JSON.parse(e.data)));
    es.addEventListener('room-deleted', (e) => {
      if (JSON.parse(e.data).id === roomId) {
        setRoomId(1);
      }
    });
    return () => {
      ignore = true;
      es.close();
    };
  }, [roomId]);


    const login = async (e) => {
    e.preventDefault();

    const res = await axios.post(`${API}/users`, { name: nameInput });

    localStorage.setItem('username', res.data.name);
    setUsername(res.data.name);
  };

    const createRoom = async () => {
    const name = prompt('Room name');

    if (name) {
      await axios.post(`${API}/rooms`, { name });
    }
  };

    const renameRoom = async (id) => {
    const name = prompt('New name');

    if (name) {
      await axios.patch(`${API}/rooms/${id}`, { name });
    }
  };

  const deleteRoom = (id) => axios.delete(`${API}/rooms/${id}`);


  if (!username) {
    return (
      <section className="section content">
        <form onSubmit={login}>
          <input
            className="input"
            placeholder="Your name"
            value={nameInput}
            onChange={(e) => setNameInput(e.target.value)}
          />
          <button className="button">Enter</button>
        </form>
      </section>
    );
  }


  return (
    <section className="section content">
      <h1 className="title">Chat application</h1>

      <div>
        {rooms.map((room) => (
          <div key={room.id}>
            <button
              className="button"
              disabled={room.id === roomId}
              onClick={() => setRoomId(room.id)}
            >
              {room.name}
            </button>
            <button className="button" onClick={() => renameRoom(room.id)}>
              Rename
            </button>
            {room.id !== 1 && (
              <button className="button" onClick={() => deleteRoom(room.id)}>
                Delete
              </button>
            )}
          </div>
        ))}
        <button className="button" onClick={createRoom}>
          + New room
        </button>
      </div>

      <MessageForm username={username} roomId={roomId} />
      <MessageList messages={messages} />
    </section>
  );
}




