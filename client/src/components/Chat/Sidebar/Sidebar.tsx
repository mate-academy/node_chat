import type React from 'react';
import type { Room } from '../../../types/Room';

type Props = {
  userName: string;
  rooms: Room[];
  error: string;
};

export const Sidebar: React.FC<Props> = ({ userName, rooms, error }) => {
  return (
    <div className="menu">
      <p className="title is-5">Hello, {userName} 👋</p>

      <p className="menu-label">Rooms</p>

      <ul className="menu-list">
        {rooms.map((room) => (
          <li key={room.id}>
            <a># {room.name}</a>
          </li>
        ))}
      </ul>
      {error && <p className="help is-danger">{error}</p>}
    </div>
  );
};
