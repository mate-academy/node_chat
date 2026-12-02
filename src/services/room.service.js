'use strict';

const { randomUUID } = require('node:crypto');
const { rooms } = require('../store');

const getAll = () => {
  return rooms;
};

const create = (name) => {
  const newRoom = {
    id: randomUUID(),
    name,
  };

  rooms.push(newRoom);

  return newRoom;
};

module.exports = {
  getAll,
  create,
};
