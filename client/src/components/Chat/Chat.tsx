import type React from 'react';
import { Sidebar } from './Sidebar';
import { RoomView } from './RoomView';
import { useEffect, useState } from 'react';
import type { Room } from '../../types/Room';
import { apiRooms } from '../../api/rooms';

type Props = {
  userName: string;
};

export const Chat: React.FC<Props> = ({ userName }) => {
  const [rooms, setRooms] = useState<Room[]>([]);
  const [error, setError] = useState('');
  const [selectedRoomId, setSelectedRoomId] = useState<string | null>(null);

  useEffect(() => {
    const loadRooms = async () => {
      try {
        const { data } = await apiRooms.getRooms();
        setRooms(data);
      } catch {
        setError(`Couldn't load rooms`);
      }
    };

    loadRooms();
  }, []);

  return (
    <section className="hero is-fullheight">
      <div className="hero-body">
        <div className="container">
          <div className="box chat">
            <div className="columns">
              <aside className="column is-3 has-background-dark">
                <Sidebar
                  userName={userName}
                  rooms={rooms}
                  error={error}
                  setSelectedRoomId={setSelectedRoomId}
                  selectedRoomId={selectedRoomId}
                />
              </aside>
              <main className="column">
                {selectedRoomId}
                <RoomView />
              </main>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
