'use strict';

// const { randomUUID } = require('node:crypto');
const { messages } = require('../store');

const getRoomIdMessages = (id) => {
  return messages.filter((message) => message.roomId === id);
};

module.exports = {
  getRoomIdMessages,
};
