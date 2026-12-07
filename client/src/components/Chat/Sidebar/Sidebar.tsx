import type React from 'react';
import type { Room } from '../../../types/Room';
import { RoomForm } from '../RoomForm';

type Props = {
  userName: string;
  rooms: Room[];
  error: string;
  selectedRoomId: string | null;
  setSelectedRoomId: (id: string) => void;
  onAddRoom: (newRoom: Room) => void;
  deleteRoom: (id: string) => void;
};

export const Sidebar: React.FC<Props> = ({
  userName,
  rooms,
  error,
  selectedRoomId,
  onAddRoom,
  setSelectedRoomId,
  deleteRoom,
}) => {
  return (
    <div className="menu">
      <p className="title is-5">Hello, {userName} 👋</p>

      <p className="menu-label">Rooms</p>

      <ul className="menu-list">
        {rooms.map((room) => (
          <li key={room.id} className="is-flex is-align-items-center">
            <a
              onClick={() => setSelectedRoomId(room.id)}
              className={`is-flex-grow-1 ${room.id === selectedRoomId ? 'is-active' : ''}`}
            >
              # {room.name}
            </a>
            <button
              style={{width: 'auto'}}
              type="button"
              className="ml-2"
              onClick={() => deleteRoom(room.id)}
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
