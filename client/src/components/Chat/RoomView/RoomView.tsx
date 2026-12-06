import type React from "react";
import type { Room } from "../../../types/Room";

type Props = {
  selectedRoom: Room;
};

export const RoomView: React.FC<Props> = ({ selectedRoom }) => {
  return (
    <div>
      <h2 className="title is-4"># {selectedRoom.name}</h2>
    </div>
  );
};
