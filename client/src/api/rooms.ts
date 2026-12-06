import { api } from './axios';
import type { Room } from '../types/Room';

const getRooms = () => {
  return api.get<Room[]>('/rooms');
};

export const apiRooms = {
  getRooms,
};
