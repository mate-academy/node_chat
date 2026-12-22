'use strict';

const { WebSocketServer, WebSocket } = require('ws');
const {
  USERNAME_MAX,
  MESSAGE_MAX,
  normalizeText,
} = require('./utils/validation');

const createChatSocket = ({ server, store }) => {
  const wss = new WebSocketServer({ server });

  const send = (socket, payload) => {
    if (socket.readyState === WebSocket.OPEN) {
      socket.send(JSON.stringify(payload));
    }
  };

  const broadcast = (payload, filter = () => true) => {
    wss.clients.forEach((socket) => {
      if (filter(socket)) {
        send(socket, payload);
      }
    });
  };

  const broadcastRooms = () => {
    broadcast({ type: 'rooms', rooms: store.getRooms() });
  };

  const notifyRoomDeleted = (roomId) => {
    wss.clients.forEach((socket) => {
      if (socket.roomId === roomId) {
        socket.roomId = null;
      }
    });

    broadcast({ type: 'roomDeleted', roomId });
    broadcastRooms();
  };

  const handleJoin = (socket, { roomId, username }) => {
    const name = normalizeText(username, USERNAME_MAX);

    if (!name) {
      send(socket, { type: 'error', message: 'Enter a valid username' });

      return;
    }

    if (!store.getRoom(roomId)) {
      send(socket, { type: 'error', message: 'Room not found' });

      return;
    }

    socket.username = name;
    socket.roomId = roomId;

    send(socket, {
      type: 'history',
      roomId,
      messages: store.getMessages(roomId),
    });
  };

  const handleMessage = (socket, { text }) => {
    if (!socket.roomId) {
      send(socket, { type: 'error', message: 'Join a room first' });

      return;
    }

    const messageText = normalizeText(text, MESSAGE_MAX);

    if (!messageText) {
      send(socket, {
        type: 'error',
        message: `Message should be from 1 to ${MESSAGE_MAX} characters`,
      });

      return;
    }

    const message = store.addMessage({
      roomId: socket.roomId,
      author: socket.username,
      text: messageText,
    });

    broadcast(
      { type: 'message', message },
      (client) => client.roomId === message.roomId,
    );
  };

  const handlers = {
    join: handleJoin,
    message: handleMessage,
  };

  wss.on('connection', (socket) => {
    socket.roomId = null;
    socket.username = null;

    send(socket, { type: 'rooms', rooms: store.getRooms() });

    socket.on('message', (raw) => {
      let payload;

      try {
        payload = JSON.parse(raw.toString());
      } catch {
        send(socket, { type: 'error', message: 'Invalid message format' });

        return;
      }

      const handler = handlers[payload && payload.type];

      if (!handler) {
        send(socket, { type: 'error', message: 'Unknown message type' });

        return;
      }

      handler(socket, payload);
    });
  });

  return {
    wss,
    broadcastRooms,
    notifyRoomDeleted,
  };
};

module.exports = {
  createChatSocket,
};
