import { api } from './axios';
import type { User } from '../types/User';

const createUser = (name: string) => {
  return api.post<User>('/users', { name });
};

export const apiUsers = {
  createUser,
};
