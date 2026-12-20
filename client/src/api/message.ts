import type { Message } from '../types/Message';
import { api } from './axios';

const getMessages = (roomid: string) => {
  return api.get<Message[]>(`/messages/${roomid}`);
};

const createMessage = (roomid: string, author: string, text: string) => {
  return api.post<Message>(`/messages/${roomid}`, { author, text });
};

export const apiMessages = {
  getMessages,
  createMessage,
};
