import { api } from './axios';
import type { Room } from '../types/Room';

const getRooms = () => {
  return api.get<Room[]>('/rooms');
};

const create = (name: string) => {
  return api.post<Room>('/rooms', { name });
};

const remove = (id: string) => {
  return api.delete(`/rooms/${id}`);
};

const rename = (id: string, name: string) => {
  return api.patch<Room>(`/rooms/${id}`, { name });
};

export const apiRooms = {
  getRooms,
  create,
  remove,
  rename,
};
