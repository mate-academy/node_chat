import { api } from './axios';
import type { User } from '../types/User';

export const createUser = (name: string) => {
  return api.post<User>('/users', { name });
};
