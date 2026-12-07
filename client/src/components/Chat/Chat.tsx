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

  const selectedRoom = rooms.find((room) => room.id === selectedRoomId);
  const addRoom = (newRoom: Room) => {
    setRooms((prevRooms) => [...prevRooms, newRoom]);
  };

  const deleteRoom = async(id: string) => {
    try{
      await apiRooms.remove(id);
      setRooms((prev) => prev.filter((room) => room.id !== id));
      setError('');

      if (selectedRoomId === id) {
        setSelectedRoomId(null);
      }
    }catch{
      setError('Room is not delete, please try again');
    }
  };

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
                  onAddRoom={addRoom}
                  deleteRoom={deleteRoom}
                />
              </aside>
              <main className="column">
                {selectedRoom ? (
                  <RoomView selectedRoom={selectedRoom} author={userName} />
                ) : (
                  <p className="has-text-grey has-text-centered">
                    Select a room to start chatting
                  </p>
                )}
              </main>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
