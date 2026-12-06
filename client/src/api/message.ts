import type { Message } from '../types/Message';
import { api } from './axios';

const getMessages = (roomid: string) => {
  return api.get<Message[]>(`/messages/${roomid}`);
};

export const apiMessages = {
  getMessages,
};
