import { io } from 'socket.io-client';

const SERVER_URL = import.meta.env.VITE_SERVER_URL || 'http://localhost:3000';
const TIMEOUT_MS = 5000;

export const socket = io(SERVER_URL);

export function request(event, data = {}) {
  return new Promise((resolve) => {
    socket.timeout(TIMEOUT_MS).emit(event, data, (err, response) => {
      if (err) {
        resolve({ ok: false, error: 'Server is not responding' });

        return;
      }

      resolve(response);
    });
  });
}
