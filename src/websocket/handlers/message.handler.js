import { ServerEvent } from '../../constants/events.js';
import { messageService } from '../../services/message.service.js';
import { WebSocket } from 'ws';
import { roomService } from '../../services/room.service.js';
import { AppError } from '../../errors/app.error.js';

const send = async ({ wss, ws, payload }) => {
  const roomId = payload?.roomId;

  if (!Number.isInteger(roomId) || roomId <= 0) {
    throw AppError.invalidRoomId();
  }

  const message = payload?.text;

  if (typeof message !== 'string') {
    throw AppError.invalidMessage('Message should be a string');
  }

  const normalizedMessage = message.trim();

  if (!normalizedMessage) {
    throw AppError.invalidMessage('Message shouldnt be empty');
  }

  const result = await messageService.send(
    ws.userId,
    roomId,
    normalizedMessage,
  );

  const memberIds = await roomService.getMemberIds(roomId);

  wss.clients.forEach((client) => {
    if (memberIds.has(client.userId) && client.readyState === WebSocket.OPEN) {
      client.send(
        JSON.stringify({
          type: ServerEvent.MESSAGE_CREATED,
          payload: {
            roomId,
            message: result,
          },
        }),
      );
    }
  });
};

export const messageHandler = {
  send,
};
