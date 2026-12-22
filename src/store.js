'use strict';

const fs = require('fs');
const path = require('path');
const { randomUUID } = require('crypto');

const DEFAULT_ROOM = 'General';

const readData = (filePath) => {
  if (!filePath || !fs.existsSync(filePath)) {
    return { rooms: [], messages: [] };
  }

  const data = JSON.parse(fs.readFileSync(filePath, 'utf8'));

  return {
    rooms: Array.isArray(data.rooms) ? data.rooms : [],
    messages: Array.isArray(data.messages) ? data.messages : [],
  };
};

const createStore = ({ filePath } = {}) => {
  const data = readData(filePath);
  let writing = Promise.resolve();

  const save = () => {
    if (!filePath) {
      return;
    }

    const json = JSON.stringify(data, null, 2);

    writing = writing
      .then(async () => {
        await fs.promises.mkdir(path.dirname(filePath), { recursive: true });
        await fs.promises.writeFile(filePath, json);
      })
      .catch((error) => {
        // eslint-disable-next-line no-console
        console.error('Failed to save chat data', error);
      });
  };

  const getRooms = () => data.rooms;

  const getRoom = (id) => data.rooms.find((room) => room.id === id) || null;

  const createRoom = (name) => {
    const room = {
      id: randomUUID(),
      name,
      createdAt: new Date().toISOString(),
    };

    data.rooms.push(room);
    save();

    return room;
  };

  const renameRoom = (id, name) => {
    const room = getRoom(id);

    if (!room) {
      return null;
    }

    room.name = name;
    save();

    return room;
  };

  const deleteRoom = (id) => {
    const index = data.rooms.findIndex((room) => room.id === id);

    if (index === -1) {
      return false;
    }

    data.rooms.splice(index, 1);
    data.messages = data.messages.filter((message) => message.roomId !== id);
    save();

    return true;
  };

  const getMessages = (roomId) => {
    return data.messages.filter((message) => message.roomId === roomId);
  };

  const addMessage = ({ roomId, author, text }) => {
    const message = {
      id: randomUUID(),
      roomId,
      author,
      text,
      time: new Date().toISOString(),
    };

    data.messages.push(message);
    save();

    return message;
  };

  const flush = () => writing;

  if (data.rooms.length === 0) {
    createRoom(DEFAULT_ROOM);
  }

  return {
    getRooms,
    getRoom,
    createRoom,
    renameRoom,
    deleteRoom,
    getMessages,
    addMessage,
    flush,
  };
};

module.exports = {
  createStore,
  DEFAULT_ROOM,
};
