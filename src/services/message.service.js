'use strict';

const { randomUUID } = require('node:crypto');
const { messages } = require('../store');

const getRoomIdMessages = (id) => {
  return messages.filter((message) => message.roomId === id);
};

const create = (author, text, roomId) => {
  const id = randomUUID();
  const newMessage = {
    id,
    roomId,
    author,
    text,
    date: new Date(),
  };

  messages.push(newMessage);

  return newMessage;
};

module.exports = {
  getRoomIdMessages,
  create,
};
