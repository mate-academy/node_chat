import { ClientEvent, ServerEvent } from '../constants/events.js';
import { WebSocketServer, WebSocket } from 'ws';
import { userHandler } from './handlers/user.handler.js';
import { roomHandler } from './handlers/room.handler.js';
import { messageHandler } from './handlers/message.handler.js';
import { AppError } from '../errors/app.error.js';

const handlers = new Map([
  [ClientEvent.USER_REGISTER, userHandler.register],
  [ClientEvent.USER_RESUME, userHandler.resume],
  [ClientEvent.ROOM_LIST, roomHandler.list],
  [ClientEvent.ROOM_CREATE, roomHandler.create],
  [ClientEvent.ROOM_RENAME, roomHandler.rename],
  [ClientEvent.ROOM_DELETE, roomHandler.remove],
  [ClientEvent.ROOM_JOIN, roomHandler.join],
  [ClientEvent.ROOM_LEAVE, roomHandler.leave],
  [ClientEvent.ROOM_HISTORY, roomHandler.history],
  [ClientEvent.MESSAGE_SEND, messageHandler.send],
]);

const handleAuth = async ({ ws, payload, handler }) => {
  if (ws.userId || ws.authPending) {
    throw AppError.authUnavailable();
  }

  ws.authPending = true;

  try {
    await handler({ ws, payload });
  } finally {
    ws.authPending = false;
  }
};

export function initWebSocket(server) {
  const wss = new WebSocketServer({ server });

  wss.on('connection', (ws) => {
    ws.on('error', (error) => {
      console.error('WebSocket connection error', error);
    });

    ws.on('message', async (message) => {
      try {
        let event;

        try {
          event = JSON.parse(message.toString());
        } catch {
          throw AppError.invalidJson();
        }

        const { type, payload } = event ?? {};
        const handler = handlers.get(type);

        if (!handler) {
          throw AppError.unknownEvent();
        }

        if (
          type === ClientEvent.USER_REGISTER ||
          type === ClientEvent.USER_RESUME
        ) {
          await handleAuth({ ws, payload, handler });

          return;
        }

        if (!ws.userId) {
          throw AppError.unauthorized();
        }

        await handler({ wss, ws, payload });
      } catch (error) {
        if (!(error instanceof AppError)) {
          console.error(error);
        }

        const appError =
          error instanceof AppError ? error : AppError.internal();

        if (ws.readyState === WebSocket.OPEN) {
          ws.send(
            JSON.stringify({
              type: ServerEvent.ERROR,
              payload: {
                code: appError.code,
                message: appError.message,
              },
            }),
          );
        }
      }
    });
  });
}
