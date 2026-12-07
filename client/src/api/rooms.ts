import { api } from './axios';
import type { Room } from '../types/Room';

const getRooms = () => {
  return api.get<Room[]>('/rooms');
};

const create = (name: string) => {
  return api.post<Room>('/rooms', { name });
};

export const apiRooms = {
  getRooms,
  create,
};
