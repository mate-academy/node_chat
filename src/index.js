'use strict';

const express = require('express');
const http = require('http');
const path = require('path');
const { randomUUID } = require('crypto');
const { Server } = require('socket.io');

const app = express();
const server = http.createServer(app);
const io = new Server(server);

const PORT = process.env.PORT || 3000;

app.use(express.static(path.join(__dirname, 'public')));

const rooms = new Map();

rooms.set('general', {
  id: 'general',
  name: 'General',
  messages: [],
});

function sendRooms() {
  const roomList = [...rooms.values()].map(({ id, name }) => ({
    id,
    name,
  }));

  io.emit('rooms', roomList);
}

function joinRoom(socket, roomId) {
  const room = rooms.get(roomId);

  if (!room) {
    return;
  }

  if (socket.data.roomId) {
    socket.leave(socket.data.roomId);
  }

  socket.join(roomId);
  socket.data.roomId = roomId;

  socket.emit('roomJoined', room);
}

io.on('connection', (socket) => {
  socket.on('setUsername', (username) => {
    if (typeof username !== 'string' || !username.trim()) {
      return;
    }

    socket.data.username = username.trim();

    socket.emit('usernameSaved', socket.data.username);

    sendRooms();
    joinRoom(socket, 'general');
  });

  socket.on('createRoom', (name) => {
    if (!socket.data.username || typeof name !== 'string' || !name.trim()) {
      return;
    }

    const id = randomUUID();

    rooms.set(id, {
      id,
      name: name.trim(),
      messages: [],
    });

    sendRooms();
    joinRoom(socket, id);
  });

  socket.on('joinRoom', (roomId) => {
    if (!socket.data.username) {
      return;
    }

    joinRoom(socket, roomId);
  });

  socket.on('renameRoom', ({ roomId, name } = {}) => {
    const room = rooms.get(roomId);

    if (
      !socket.data.username ||
      !room ||
      typeof name !== 'string' ||
      !name.trim()
    ) {
      return;
    }

    room.name = name.trim();

    sendRooms();
  });

  socket.on('deleteRoom', (roomId) => {
    if (!socket.data.username || roomId === 'general' || !rooms.has(roomId)) {
      return;
    }

    rooms.delete(roomId);

    for (const client of io.sockets.sockets.values()) {
      if (client.data.roomId === roomId) {
        joinRoom(client, 'general');
      }
    }

    sendRooms();
  });

  socket.on('sendMessage', (text) => {
    const room = rooms.get(socket.data.roomId);

    if (
      !socket.data.username ||
      !room ||
      typeof text !== 'string' ||
      !text.trim()
    ) {
      return;
    }

    const message = {
      author: socket.data.username,
      time: new Date().toISOString(),
      text: text.trim(),
    };

    room.messages.push(message);

    io.to(room.id).emit('message', message);
  });
});

server.listen(PORT, () => {
  // eslint-disable-next-line no-console
  console.log(`Server running at http://localhost:${PORT}`);
});
