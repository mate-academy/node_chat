import React, { useState } from 'react';
import { apiRooms } from '../../../api/rooms';
import type { Room } from '../../../types/Room';

type Props = {
  onAddRoom: (newRoom: Room) => void;
};

export const RoomForm: React.FC<Props> = ({ onAddRoom }) => {
  const [nameRoom, setNameRoom] = useState('');
  const [error, setError] = useState('');

  const handleSendName = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const normalizeNameRoom = nameRoom.trim();

    if (!normalizeNameRoom) {
      setError('Room name is required');

      return;
    }

    try {
      const { data } = await apiRooms.create(normalizeNameRoom);

      onAddRoom(data);
      setNameRoom('');
      setError('');
    } catch {
      setError(`Couldn't create room`);
    }
  };

  return (
    <form onSubmit={handleSendName} className="mt-3">
      <div className="field has-addons">
        <div className="control is-expanded">
          <input
            className="input"
            type="text"
            placeholder="Create room..."
            value={nameRoom}
            onChange={(event) => setNameRoom(event.target.value)}
          />
        </div>

        <div className="control">
          <button type="submit" className="button is-warning">
            Create ›
          </button>
        </div>
      </div>

      {error && <p className="help is-danger">{error}</p>}
    </form>
  );
};
