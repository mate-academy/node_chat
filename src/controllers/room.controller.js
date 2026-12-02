'use strict';

const roomService = require('../services/room.service');

const getRooms = (req, res) => {
  const rooms = roomService.getAll();

  res.send(rooms);
};

const createRoom = (req, res) => {
  const { name } = req.body;

  const newRoom = roomService.create(name);

  res.status(201).send(newRoom);
};

module.exports = {
  getRooms,
  createRoom,
};
