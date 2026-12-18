'use strict';

const { randomUUID } = require('crypto');

const MAX_MESSAGES_PER_ROOM = 500;

const rooms = new Map();

function toPublicRoom(room) {
  return { id: room.id, name: room.name };
}

function listRooms() {
  return [...rooms.values()].map(toPublicRoom);
}

function getRoom(id) {
  return rooms.get(id) || null;
}

function createRoom(name) {
  const room = { id: randomUUID(), name, messages: [] };

  rooms.set(room.id, room);

  return room;
}

function renameRoom(id, name) {
  const room = getRoom(id);

  if (!room) {
    return null;
  }

  room.name = name;

  return room;
}

function deleteRoom(id) {
  return rooms.delete(id);
}

function addMessage(roomId, author, text) {
  const room = getRoom(roomId);

  if (!room) {
    return null;
  }

  const message = {
    id: randomUUID(),
    author,
    text,
    time: new Date().toISOString(),
  };

  room.messages.push(message);

  if (room.messages.length > MAX_MESSAGES_PER_ROOM) {
    room.messages.shift();
  }

  return message;
}

createRoom('General');

module.exports = {
  toPublicRoom,
  listRooms,
  getRoom,
  createRoom,
  renameRoom,
  deleteRoom,
  addMessage,
};
