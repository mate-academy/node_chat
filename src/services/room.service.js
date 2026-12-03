'use strict';

const { randomUUID } = require('node:crypto');
const { rooms } = require('../store');

const findByRoomName = (name) => {
  return rooms.find((room) => room.name === name);
};

const findById = (id) => {
  return rooms.find((room) => room.id === id);
};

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

const rename = (name, id) => {
  const room = findById(id);

  room.name = name;

  return room;
};

module.exports = {
  getAll,
  create,
  findByRoomName,
  findById,
  rename,
};
