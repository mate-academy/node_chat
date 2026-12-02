'use strict';

const roomService = require('../services/room.service');

const getRooms = (req, res) => {
  const rooms = roomService.getAll();

  res.send(rooms);
};

module.exports = {
  getRooms,
};
