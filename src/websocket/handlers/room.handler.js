import { WebSocket } from 'ws';
import { ServerEvent } from '../../constants/events.js';
import { roomService } from '../../services/room.service.js';
import { messageService } from '../../services/message.service.js';
import { AppError } from '../../errors/app.error.js';

const list = async ({ ws }) => {
  const rooms = await roomService.list(ws.userId);

  return ws.send(
    JSON.stringify({
      type: ServerEvent.ROOM_LIST,
      payload: {
        rooms,
      },
    }),
  );
};

const create = async ({ wss, ws, payload }) => {
  const roomName = payload?.name;

  if (typeof roomName !== 'string') {
    throw AppError.invalidRoomName('No room name');
  }

  const normalizedRoomName = roomName.trim();

  if (!normalizedRoomName || normalizedRoomName.length > 40) {
    throw AppError.invalidRoomName('Room name long');
  }

  const room = await roomService.create(ws.userId, normalizedRoomName);

  wss.clients.forEach((client) => {
    if (client.userId && client.readyState === WebSocket.OPEN) {
      client.send(
        JSON.stringify({
          type: ServerEvent.ROOM_CREATED,
          payload: {
            room: {
              ...room,
              joined: client.userId === room.creatorId,
            },
          },
        }),
      );
    }
  });
};

const rename = async ({ wss, ws, payload }) => {
  const roomId = payload?.roomId;
  const roomName = payload?.name;

  if (!Number.isInteger(roomId) || roomId <= 0) {
    throw AppError.invalidRoomId();
  }

  if (typeof roomName !== 'string') {
    throw AppError.invalidRoomName('Room name must be a string');
  }

  const normalizedRoomName = roomName.trim();

  if (!normalizedRoomName || normalizedRoomName.length > 40) {
    throw AppError.invalidRoomName('Room name must contain 1-40 characters');
  }

  const room = await roomService.rename(ws.userId, roomId, normalizedRoomName);

  wss.clients.forEach((client) => {
    if (client.userId && client.readyState === WebSocket.OPEN) {
      client.send(
        JSON.stringify({
          type: ServerEvent.ROOM_RENAMED,
          payload: room,
        }),
      );
    }
  });
};

const remove = async ({ wss, ws, payload }) => {
  const roomId = payload?.roomId;

  if (!Number.isInteger(roomId) || roomId <= 0) {
    throw AppError.invalidRoomId();
  }

  const result = await roomService.remove(ws.userId, roomId);

  wss.clients.forEach((client) => {
    if (client.userId && client.readyState === WebSocket.OPEN) {
      client.send(
        JSON.stringify({
          type: ServerEvent.ROOM_DELETED,
          payload: result,
        }),
      );
    }
  });
};

const join = async ({ wss, ws, payload }) => {
  const roomId = payload?.roomId;

  if (!Number.isInteger(roomId) || roomId <= 0) {
    throw AppError.invalidRoomId();
  }

  const result = await roomService.join(ws.userId, roomId);

  wss.clients.forEach((client) => {
    if (client.userId === ws.userId && client.readyState === WebSocket.OPEN) {
      client.send(
        JSON.stringify({
          type: ServerEvent.ROOM_JOINED,
          payload: result,
        }),
      );
    }
  });
};

const leave = async ({ wss, ws, payload }) => {
  const roomId = payload?.roomId;

  if (!Number.isInteger(roomId) || roomId <= 0) {
    throw AppError.invalidRoomId();
  }

  const result = await roomService.leave(ws.userId, roomId);

  wss.clients.forEach((client) => {
    if (client.userId === ws.userId && client.readyState === WebSocket.OPEN) {
      client.send(
        JSON.stringify({
          type: ServerEvent.ROOM_LEFT,
          payload: result,
        }),
      );
    }
  });
};

const history = async ({ ws, payload }) => {
  const roomId = payload?.roomId;

  if (!Number.isInteger(roomId) || roomId <= 0) {
    throw AppError.invalidRoomId();
  }

  const result = await messageService.history(ws.userId, roomId);

  return ws.send(
    JSON.stringify({
      type: ServerEvent.ROOM_HISTORY,
      payload: { roomId: result.roomId, messages: result.messages },
    }),
  );
};

export const roomHandler = {
  list,
  create,
  rename,
  remove,
  join,
  leave,
  history,
};
