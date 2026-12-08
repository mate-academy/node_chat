import type React from 'react';
import type { Room } from '../../../types/Room';
import { RoomForm } from '../RoomForm';
import { useState } from 'react';

type Props = {
  userName: string;
  rooms: Room[];
  error: string;
  selectedRoomId: string | null;
  onSelectRoom: (id: string) => void;
  onAddRoom: (newRoom: Room) => void;
  onDeleteRoom: (id: string) => void;
  onRenameRoom: (id: string, name: string) => void;
};

export const Sidebar: React.FC<Props> = ({
  userName,
  rooms,
  error,
  selectedRoomId,
  onAddRoom,
  onSelectRoom,
  onDeleteRoom,
  onRenameRoom,
}) => {
  const [editingRoomId, setEditingRoomId] = useState('');
  const [nameRoom, setNameRoom] = useState('');

  const handleSendNewNameRoom = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    onRenameRoom(editingRoomId, nameRoom);
    setNameRoom('');
    setEditingRoomId('');
  };

  const startEditing = (room: Room) => {
    setEditingRoomId(room.id);
    setNameRoom(room.name);
  };

  return (
    <div className="menu">
      <p className="title is-5">Hello, {userName} 👋</p>

      <p className="menu-label">Rooms</p>

      <ul className="menu-list">
        {rooms.map((room) => (
          <li key={room.id} className="is-flex is-align-items-center">
            {room.id === editingRoomId ? (
              <form className="is-flex-grow-1" onSubmit={handleSendNewNameRoom}>
                <input
                  className="input is-small"
                  type="text"
                  autoFocus
                  value={nameRoom}
                  onChange={(event) => setNameRoom(event.target.value)}
                />
              </form>
            ) : (
              <a
                onClick={() => onSelectRoom(room.id)}
                className={`is-flex-grow-1 ${room.id === selectedRoomId ? 'is-active' : ''}`}
                onDoubleClick={() => startEditing(room)}
              >
                # {room.name}
              </a>
            )}

            <button
              style={{ width: 'auto' }}
              type="button"
              className="ml-2"
              onClick={() => startEditing(room)}
              aria-label="Rename room"
            >
              ✏️
            </button>
            <button
              style={{ width: 'auto' }}
              type="button"
              className="ml-2"
              onClick={() => onDeleteRoom(room.id)}
              aria-label="Delete room"
            >
              🗑️
            </button>
          </li>
        ))}
      </ul>
      {error && <p className="help is-danger">{error}</p>}
      <RoomForm onAddRoom={onAddRoom} />
    </div>
  );
};
