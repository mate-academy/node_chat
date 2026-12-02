'use strict';

const { createMessage } = require('./messages');

function setupSocket(io, users, roomFunctions) {
  io.on('connection', (socket) => {
    // eslint-disable-next-line no-console
    console.log(`User connected: ${socket.id}`);

    socket.emit('rooms-list', roomFunctions.getRooms());

    socket.on('set-username', (username) => {
      const trimmedUsername = username.trim();

      if (!trimmedUsername) {
        return;
      }

      users.set(socket.id, trimmedUsername);

      // eslint-disable-next-line no-console
      console.log('New username:', trimmedUsername);
    });

    socket.on('create-room', (roomName) => {
      const room = roomFunctions.createRoom(roomName);

      if (!room) {
        return;
      }

      io.emit('rooms-list', roomFunctions.getRooms());
    });

    socket.on('rename-room', ({ roomId, newName }) => {
      const room = roomFunctions.renameRoom(roomId, newName);

      if (!room) {
        return;
      }

      io.emit('rooms-list', roomFunctions.getRooms());
    });

    socket.on('delete-room', (roomId) => {
      const deleted = roomFunctions.deleteRoom(roomId);

      if (!deleted) {
        return;
      }

      io.emit('rooms-list', roomFunctions.getRooms());
    });

    socket.on('join-room', (newRoomId) => {
      const joinedRoom = roomFunctions.getRoom(newRoomId);

      if (!joinedRoom) {
        return;
      }

      if (socket.data.roomId) {
        socket.leave(socket.data.roomId);
      }

      socket.join(newRoomId);
      socket.data.roomId = newRoomId;

      socket.emit('room-joined', joinedRoom);
    });

    socket.on('send-message', (text) => {
      const username = users.get(socket.id);
      const roomId = socket.data.roomId;

      if (!username || !roomId) {
        return;
      }

      const room = roomFunctions.getRoom(roomId);

      if (!room) {
        return;
      }

      const message = createMessage(username, text);

      if (!message) {
        return;
      }

      room.messages.push(message);

      io.to(roomId).emit('new-message', message);
    });

    socket.on('disconnect', () => {
      users.delete(socket.id);

      // eslint-disable-next-line no-console
      console.log(`User disconnected: ${socket.id}`);
    });
  });
}

module.exports = setupSocket;
