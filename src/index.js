'use strict';
/* eslint-disable no-console */

const { createServer } = require('http');
const { Server } = require('socket.io');
const store = require('./store');
const { LIMITS, readText } = require('./validation');

const PORT = Number(process.env.PORT) || 3000;
const CLIENT_URL = process.env.CLIENT_URL || 'http://localhost:5173';

const httpServer = createServer();
const io = new Server(httpServer, {
  cors: { origin: CLIENT_URL },
});

function reply(ack, payload) {
  if (typeof ack === 'function') {
    ack(payload);
  }
}

function fail(ack, error) {
  reply(ack, { ok: false, error });
}

function broadcastRooms() {
  io.emit('rooms:update', store.listRooms());
}

io.on('connection', (socket) => {
  socket.emit('rooms:update', store.listRooms());

  function isLoggedIn(ack) {
    if (!socket.data.username) {
      fail(ack, 'Enter your name first');

      return false;
    }

    return true;
  }

  function leaveCurrentRoom() {
    if (socket.data.roomId) {
      socket.leave(socket.data.roomId);
      socket.data.roomId = null;
    }
  }

  socket.on('rooms:list', (data, ack) => {
    reply(ack, { ok: true, rooms: store.listRooms() });
  });

  socket.on('user:login', (data, ack) => {
    const { username } = data || {};
    const name = readText(username, LIMITS.username);

    if (!name) {
      return fail(ack, `Name is required (max ${LIMITS.username} characters)`);
    }

    socket.data.username = name;
    reply(ack, { ok: true, username: name });
  });

  socket.on('room:create', (data, ack) => {
    if (!isLoggedIn(ack)) {
      return;
    }

    const { name } = data || {};
    const roomName = readText(name, LIMITS.roomName);

    if (!roomName) {
      return fail(
        ack,
        `Room name is required (max ${LIMITS.roomName} characters)`,
      );
    }

    const room = store.createRoom(roomName);

    broadcastRooms();
    reply(ack, { ok: true, room: store.toPublicRoom(room) });
  });

  socket.on('room:rename', (data, ack) => {
    if (!isLoggedIn(ack)) {
      return;
    }

    const { roomId, name } = data || {};
    const roomName = readText(name, LIMITS.roomName);

    if (!roomName) {
      return fail(
        ack,
        `Room name is required (max ${LIMITS.roomName} characters)`,
      );
    }

    const room = store.renameRoom(roomId, roomName);

    if (!room) {
      return fail(ack, 'Room not found');
    }

    broadcastRooms();
    reply(ack, { ok: true, room: store.toPublicRoom(room) });
  });

  socket.on('room:delete', (data, ack) => {
    if (!isLoggedIn(ack)) {
      return;
    }

    const { roomId } = data || {};

    if (!store.deleteRoom(roomId)) {
      return fail(ack, 'Room not found');
    }

    io.to(roomId).emit('room:deleted', roomId);
    io.in(roomId).socketsLeave(roomId);
    broadcastRooms();
    reply(ack, { ok: true });
  });

  socket.on('room:join', (data, ack) => {
    if (!isLoggedIn(ack)) {
      return;
    }

    const { roomId } = data || {};
    const room = store.getRoom(roomId);

    if (!room) {
      return fail(ack, 'Room not found');
    }

    leaveCurrentRoom();
    socket.join(room.id);
    socket.data.roomId = room.id;

    reply(ack, {
      ok: true,
      room: store.toPublicRoom(room),
      messages: room.messages,
    });
  });

  socket.on('room:leave', (data, ack) => {
    leaveCurrentRoom();
    reply(ack, { ok: true });
  });

  socket.on('message:send', (data, ack) => {
    if (!isLoggedIn(ack)) {
      return;
    }

    const { text } = data || {};
    const messageText = readText(text, LIMITS.message);

    if (!messageText) {
      return fail(ack, `Message is empty or too long (max ${LIMITS.message})`);
    }

    const { roomId, username } = socket.data;
    const message = store.addMessage(roomId, username, messageText);

    if (!message) {
      return fail(ack, 'Join a room first');
    }

    io.to(roomId).emit('message:new', message);
    reply(ack, { ok: true });
  });
});

if (require.main === module) {
  httpServer.listen(PORT, () => {
    console.log(`Chat server is running on http://localhost:${PORT}`);
  });
}

module.exports = { io, httpServer };
