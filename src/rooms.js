'use strict';

const { randomUUID } = require('node:crypto');

const rooms = new Map();

rooms.set('general', {
  id: 'general',
  name: 'General',
  messages: [],
});

function createRoom(name) {
  const trimmedName = name.trim();

  if (!trimmedName) {
    return null;
  }

  const id = randomUUID();

  const room = {
    id,
    name: trimmedName,
    messages: [],
  };

  rooms.set(id, room);

  return room;
}

function renameRoom(roomId, newName) {
  const room = rooms.get(roomId);
  const trimmedName = newName.trim();

  if (!room || !trimmedName) {
    return null;
  }

  room.name = trimmedName;

  return room;
}

function deleteRoom(roomId) {
  if (roomId === 'general') {
    return false;
  }

  return rooms.delete(roomId);
}

function getRooms() {
  return Array.from(rooms.values());
}

function getRoom(roomId) {
  return rooms.get(roomId) || null;
}

module.exports = {
  createRoom,
  renameRoom,
  deleteRoom,
  getRooms,
  getRoom,
};
